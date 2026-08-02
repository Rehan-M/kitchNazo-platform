import type { Promotion, PromotionInput } from '@/types/menu';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ?? 'http://localhost:3000';

async function getAuthHeaders(
  getToken: () => Promise<string | null>,
): Promise<HeadersInit> {
  const token = await getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function fetchPromotions(
  kitchenId: string,
  getToken: () => Promise<string | null>,
): Promise<Promotion[]> {
  const headers = await getAuthHeaders(getToken);
  const response = await fetch(
    `${API_BASE_URL}/api/promotions?kitchenId=${encodeURIComponent(kitchenId)}`,
    { headers, cache: 'no-store' },
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch promotions (${response.status})`);
  }

  return response.json() as Promise<Promotion[]>;
}

export async function createPromotion(
  kitchenId: string,
  input: PromotionInput,
  getToken: () => Promise<string | null>,
): Promise<Promotion> {
  const headers = await getAuthHeaders(getToken);
  const response = await fetch(`${API_BASE_URL}/api/promotions`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ kitchenId, ...input }),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Failed to create promotion (${response.status}): ${message}`);
  }

  return response.json() as Promise<Promotion>;
}

export async function updatePromotion(
  id: string,
  input: Partial<PromotionInput>,
  getToken: () => Promise<string | null>,
): Promise<Promotion> {
  const headers = await getAuthHeaders(getToken);
  const response = await fetch(`${API_BASE_URL}/api/promotions/${id}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(`Failed to update promotion (${response.status})`);
  }

  return response.json() as Promise<Promotion>;
}

export async function deletePromotion(
  id: string,
  getToken: () => Promise<string | null>,
): Promise<void> {
  const headers = await getAuthHeaders(getToken);
  const response = await fetch(`${API_BASE_URL}/api/promotions/${id}`, {
    method: 'DELETE',
    headers,
  });

  if (!response.ok) {
    throw new Error(`Failed to delete promotion (${response.status})`);
  }
}
