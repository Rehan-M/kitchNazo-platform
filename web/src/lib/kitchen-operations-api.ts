const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ?? 'http://localhost:3000';

export type KitchenOpenStatus = {
  externalKitchenId: string | null;
  name: string;
  isOpen: boolean;
};

async function kitchenOpsFetch<T>(
  path: string,
  getToken: () => Promise<string | null>,
  init?: RequestInit,
): Promise<T> {
  const token = await getToken();
  const response = await fetch(`${API_BASE_URL}/api/kitchens${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    const body = await response.text();
    let message = body;

    try {
      const parsed = JSON.parse(body) as { message?: string | string[] };
      if (typeof parsed.message === 'string') {
        message = parsed.message;
      } else if (Array.isArray(parsed.message)) {
        message = parsed.message.join(', ');
      }
    } catch {
      // keep raw body
    }

    throw new Error(message || `Kitchen API error (${response.status})`);
  }

  return response.json() as Promise<T>;
}

export async function fetchKitchenOpenStatus(
  kitchenId: string,
  getToken: () => Promise<string | null>,
): Promise<KitchenOpenStatus> {
  const params = new URLSearchParams({ kitchenId });
  return kitchenOpsFetch<KitchenOpenStatus>(`/owner/status?${params}`, getToken);
}

export async function updateKitchenOpenStatus(
  kitchenId: string,
  isOpen: boolean,
  getToken: () => Promise<string | null>,
): Promise<KitchenOpenStatus> {
  const params = new URLSearchParams({ kitchenId });
  return kitchenOpsFetch<KitchenOpenStatus>(`/owner/open-status?${params}`, getToken, {
    method: 'PATCH',
    body: JSON.stringify({ isOpen }),
  });
}
