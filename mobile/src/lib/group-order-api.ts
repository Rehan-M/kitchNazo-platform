import { getAuthenticatedHeaders } from '@/lib/clerk-auth';
import { apiFetch, formatApiError } from '@/lib/api-client';

export type GroupOrderItem = {
  menuItemId: string;
  name: string;
  quantity: number;
  price: number;
  participantName?: string | null;
};

export type GroupOrderParticipant = {
  participantName: string;
  items: GroupOrderItem[];
  subtotal: number;
};

export type GroupOrderSession = {
  orderId: string;
  groupOrderCode: string;
  kitchenId: string;
  hostClerkId: string | null;
  isHost: boolean;
  isGroupOrder: true;
  status: string;
  items: GroupOrderItem[];
  participants: GroupOrderParticipant[];
  subtotal: number;
  serviceFee: number;
  totalPrice: number;
  fulfillmentType: 'delivery' | 'pickup';
  deliveryAddress: string;
  createdAt: string;
};

type GetToken = () => Promise<string | null>;

async function parseError(response: Response): Promise<string> {
  const raw = await response.text();
  try {
    const parsed = JSON.parse(raw) as { message?: string | string[] };
    if (typeof parsed.message === 'string') return parsed.message;
    if (Array.isArray(parsed.message)) return parsed.message.join(', ');
  } catch {
    // keep raw
  }
  return raw || response.statusText;
}

export async function startGroupOrder(
  getToken: GetToken,
  kitchenId: string,
): Promise<GroupOrderSession> {
  const headers = await getAuthenticatedHeaders(getToken);
  const response = await apiFetch('/orders/group/start', {
    method: 'POST',
    headers,
    body: JSON.stringify({ kitchenId }),
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return response.json() as Promise<GroupOrderSession>;
}

export async function fetchGroupOrder(
  getToken: GetToken,
  code: string,
): Promise<GroupOrderSession> {
  const headers = await getAuthenticatedHeaders(getToken);
  const response = await apiFetch(
    `/orders/group/${encodeURIComponent(code.trim().toUpperCase())}`,
    { headers },
  );

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return response.json() as Promise<GroupOrderSession>;
}

export async function addGroupOrderItem(
  getToken: GetToken,
  code: string,
  item: {
    menuItemId: string;
    name: string;
    quantity: number;
    price: number;
    participantName: string;
  },
): Promise<GroupOrderSession> {
  const headers = await getAuthenticatedHeaders(getToken);
  const response = await apiFetch(
    `/orders/group/${encodeURIComponent(code.trim().toUpperCase())}/items`,
    {
      method: 'POST',
      headers,
      body: JSON.stringify({
        ...item,
        price: Math.round(item.price * 100) / 100,
      }),
    },
  );

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return response.json() as Promise<GroupOrderSession>;
}

export async function checkoutGroupOrder(
  getToken: GetToken,
  code: string,
  payload: {
    deliveryAddress: string;
    fulfillmentType: 'delivery' | 'pickup';
    customerName?: string;
  },
): Promise<{ orderId: string; clientSecret: string }> {
  const headers = await getAuthenticatedHeaders(getToken);
  const response = await apiFetch(
    `/orders/group/${encodeURIComponent(code.trim().toUpperCase())}/checkout`,
    {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    },
  );

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  const data = (await response.json()) as {
    order: { id: string };
    clientSecret: string;
  };

  return { orderId: data.order.id, clientSecret: data.clientSecret };
}

export { formatApiError };
