import { useAuth } from '@clerk/clerk-expo';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  sendHelpChatMessage,
  type HelpChatMessage,
} from '@/lib/help-agent-api';
import { formatApiError } from '@/lib/api-client';

const WELCOME: HelpChatMessage = {
  role: 'assistant',
  content:
    'Hi — I am the KitchNazo Help Agent. Ask me about ordering, kitchen ops, or deliveries and I will tailor answers to your account role.',
};

type ListItem =
  | { id: string; kind: 'message'; message: HelpChatMessage }
  | { id: string; kind: 'typing' };

export function AIChatWidget() {
  const { isSignedIn, getToken } = useAuth();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<HelpChatMessage[]>([WELCOME]);
  const [history, setHistory] = useState<HelpChatMessage[]>([]);
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<FlatList<ListItem>>(null);

  const listData: ListItem[] = [
    ...messages.map((message, index) => ({
      id: `msg-${index}`,
      kind: 'message' as const,
      message,
    })),
    ...(typing ? [{ id: 'typing', kind: 'typing' as const }] : []),
  ];

  useEffect(() => {
    if (listData.length === 0) return;
    const timer = setTimeout(() => {
      listRef.current?.scrollToEnd({ animated: true });
    }, 50);
    return () => clearTimeout(timer);
  }, [listData.length, typing]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || typing || !isSignedIn) return;

    setInput('');
    setError(null);
    setMessages((prev) => [...prev, { role: 'user', content: trimmed }]);
    setTyping(true);

    try {
      const result = await sendHelpChatMessage(getToken, {
        message: trimmed,
        history,
      });
      setHistory(result.history);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: result.reply },
      ]);
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setTyping(false);
    }
  };

  if (!isSignedIn) {
    return (
      <View style={styles.signedOut}>
        <Text style={styles.signedOutText}>
          Sign in to chat with the KitchNazo Help Agent.
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}>
      <FlatList
        ref={listRef}
        data={listData}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          if (item.kind === 'typing') {
            return (
              <View style={[styles.bubble, styles.assistantBubble, styles.typingBubble]}>
                <ActivityIndicator size="small" color="#E85D04" />
                <Text style={styles.typingText}>AI is typing…</Text>
              </View>
            );
          }

          const isUser = item.message.role === 'user';
          return (
            <View
              style={[
                styles.bubble,
                isUser ? styles.userBubble : styles.assistantBubble,
              ]}>
              <Text style={isUser ? styles.userText : styles.assistantText}>
                {item.message.content}
              </Text>
            </View>
          );
        }}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.composer}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Ask a question…"
          placeholderTextColor="#8A8A8A"
          editable={!typing}
          multiline
          style={styles.input}
        />
        <Pressable
          onPress={() => void handleSend()}
          disabled={typing || !input.trim()}
          style={({ pressed }) => [
            styles.sendButton,
            (typing || !input.trim()) && styles.sendDisabled,
            pressed && styles.sendPressed,
          ]}>
          <Text style={styles.sendLabel}>Send</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    gap: 10,
  },
  bubble: {
    maxWidth: '85%',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#E85D04',
  },
  assistantBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F0E6DE',
  },
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  userText: {
    color: '#FFFFFF',
    fontSize: 15,
    lineHeight: 21,
  },
  assistantText: {
    color: '#1A1A1A',
    fontSize: 15,
    lineHeight: 21,
  },
  typingText: {
    color: '#6B6B6B',
    fontSize: 14,
    fontWeight: '600',
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0E6DE',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    borderWidth: 1,
    borderColor: '#F0E6DE',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#1A1A1A',
    backgroundColor: '#FFF9F5',
  },
  sendButton: {
    backgroundColor: '#E85D04',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sendPressed: {
    opacity: 0.9,
  },
  sendDisabled: {
    opacity: 0.45,
  },
  sendLabel: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  error: {
    color: '#DC2626',
    fontSize: 13,
    fontWeight: '600',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  signedOut: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  signedOutText: {
    textAlign: 'center',
    color: '#6B6B6B',
    fontSize: 15,
    lineHeight: 22,
  },
});
