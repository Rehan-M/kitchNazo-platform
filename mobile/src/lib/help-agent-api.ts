import { apiFetch, ApiRequestError } from '@/lib/api-client';
import { getAuthenticatedHeaders } from '@/lib/clerk-auth';

export type HelpChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export type HelpChatResponse = {
  reply: string;
  roleContext: 'customer' | 'kitchen' | 'driver' | 'admin';
  history: HelpChatMessage[];
};

type GetToken = (options?: { template?: string }) => Promise<string | null>;

function parseErrorMessage(body: string, fallback: string): string {
  try {
    const parsed = JSON.parse(body) as { message?: string | string[] };
    if (typeof parsed.message === 'string') return parsed.message;
    if (Array.isArray(parsed.message)) return parsed.message.join(', ');
  } catch {
    // keep raw body
  }
  return body || fallback;
}

export async function sendHelpChatMessage(
  getToken: GetToken,
  input: {
    message: string;
    history: HelpChatMessage[];
  },
): Promise<HelpChatResponse> {
  const headers = await getAuthenticatedHeaders(getToken);
  const response = await apiFetch('/help/chat', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      message: input.message,
      history: input.history,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new ApiRequestError(
      parseErrorMessage(body, `Help agent error (${response.status})`),
    );
  }

  return response.json() as Promise<HelpChatResponse>;
}
