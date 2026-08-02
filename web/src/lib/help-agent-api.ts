const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ?? 'http://localhost:3000';

export type HelpChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export type HelpChatResponse = {
  reply: string;
  roleContext: 'customer' | 'kitchen' | 'driver' | 'admin';
  history: HelpChatMessage[];
};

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
  input: {
    message: string;
    history: HelpChatMessage[];
  },
  getToken: () => Promise<string | null>,
): Promise<HelpChatResponse> {
  const token = await getToken();
  const response = await fetch(`${API_BASE_URL}/api/help/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      message: input.message,
      history: input.history,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      parseErrorMessage(body, `Help agent error (${response.status})`),
    );
  }

  return response.json() as Promise<HelpChatResponse>;
}
