'use client';

import {
  sendHelpChatMessage,
  type HelpChatMessage,
} from '@/lib/help-agent-api';
import { useAuth } from '@clerk/nextjs';
import { MessageCircle, Send, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export function AIChatWidget() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<HelpChatMessage[]>([
    {
      role: 'assistant',
      content:
        'Hi — I am the KitchNazo Help Agent. Ask me about ordering, kitchen ops, or deliveries and I will tailor answers to your account role.',
    },
  ]);
  const [history, setHistory] = useState<HelpChatMessage[]>([]);
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing, open]);

  if (!isLoaded || !isSignedIn) {
    return null;
  }

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || typing) return;

    setInput('');
    setError(null);
    setMessages((prev) => [...prev, { role: 'user', content: trimmed }]);
    setTyping(true);

    try {
      const result = await sendHelpChatMessage(
        { message: trimmed, history },
        () => getToken(),
      );
      setHistory(result.history);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: result.reply },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reach Help Agent');
    } finally {
      setTyping(false);
    }
  };

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex flex-col items-end gap-3">
      {open ? (
        <div className="pointer-events-auto flex h-[min(32rem,70vh)] w-[min(24rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl">
          <header className="flex items-center justify-between border-b border-neutral-200 bg-neutral-950 px-4 py-3 text-white">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">
                Help Agent
              </p>
              <p className="text-sm font-semibold">Ask KitchNazo AI</p>
            </div>
            <button
              type="button"
              aria-label="Close help chat"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1.5 text-neutral-300 transition-colors hover:bg-neutral-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#FFF9F5] px-4 py-4">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    message.role === 'user'
                      ? 'bg-[#E85D04] text-white'
                      : 'border border-neutral-200 bg-white text-neutral-800'
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))}

            {typing ? (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-1 rounded-2xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-500">
                  <span className="font-medium">AI is typing</span>
                  <span className="inline-flex gap-0.5 pl-1">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#E85D04] [animation-delay:-0.2s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#E85D04] [animation-delay:-0.1s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#E85D04]" />
                  </span>
                </div>
              </div>
            ) : null}

            {error ? (
              <p className="text-xs font-medium text-red-600">{error}</p>
            ) : null}

            <div ref={bottomRef} />
          </div>

          <form
            className="flex items-end gap-2 border-t border-neutral-200 bg-white p-3"
            onSubmit={(event) => {
              event.preventDefault();
              void handleSend();
            }}
          >
            <textarea
              rows={2}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  void handleSend();
                }
              }}
              placeholder="Ask a question…"
              disabled={typing}
              className="max-h-28 flex-1 resize-none rounded-xl border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-[#E85D04] focus:ring-2 focus:ring-[#E85D04]/20 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={typing || !input.trim()}
              aria-label="Send message"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E85D04] text-white transition-colors hover:bg-[#d45303] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      ) : null}

      <button
        type="button"
        aria-label={open ? 'Close help chat' : 'Open help chat'}
        onClick={() => setOpen((prev) => !prev)}
        className="pointer-events-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#E85D04] text-white shadow-lg shadow-[#E85D04]/35 transition-transform hover:scale-105 hover:bg-[#d45303]"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </div>
  );
}
