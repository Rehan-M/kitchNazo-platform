import type { MenuItem, MenuItemInput } from '@/types/menu';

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

export async function fetchMenuItems(
  kitchenId: string,
  getToken: () => Promise<string | null>,
): Promise<MenuItem[]> {
  const headers = await getAuthHeaders(getToken);
  const response = await fetch(
    `${API_BASE_URL}/api/menu-items?kitchenId=${encodeURIComponent(kitchenId)}`,
    { headers, cache: 'no-store' },
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch menu (${response.status})`);
  }

  return response.json() as Promise<MenuItem[]>;
}

export async function createMenuItem(
  kitchenId: string,
  input: MenuItemInput,
  getToken: () => Promise<string | null>,
): Promise<MenuItem> {
  const headers = await getAuthHeaders(getToken);
  const response = await fetch(`${API_BASE_URL}/api/menu-items`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ kitchenId, ...input }),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Failed to create item (${response.status}): ${message}`);
  }

  return response.json() as Promise<MenuItem>;
}

export async function updateMenuItem(
  id: string,
  input: Partial<MenuItemInput>,
  getToken: () => Promise<string | null>,
): Promise<MenuItem> {
  const headers = await getAuthHeaders(getToken);
  const response = await fetch(`${API_BASE_URL}/api/menu-items/${id}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(`Failed to update item (${response.status})`);
  }

  return response.json() as Promise<MenuItem>;
}

export async function deleteMenuItem(
  id: string,
  getToken: () => Promise<string | null>,
): Promise<void> {
  const headers = await getAuthHeaders(getToken);
  const response = await fetch(`${API_BASE_URL}/api/menu-items/${id}`, {
    method: 'DELETE',
    headers,
  });

  if (!response.ok) {
    throw new Error(`Failed to delete item (${response.status})`);
  }
}
