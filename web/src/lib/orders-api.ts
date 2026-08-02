import type { ArchivedOrder, Order, OrderStatus } from '@/types/order';
import { mapDashboardStatusToApi } from '@/types/order';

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

export async function fetchKitchenOrders(
  kitchenId: string,
  getToken: () => Promise<string | null>,
): Promise<Order[]> {
  const headers = await getAuthHeaders(getToken);
  const response = await fetch(
    `${API_BASE_URL}/api/orders?kitchenId=${encodeURIComponent(kitchenId)}`,
    { headers, cache: 'no-store' },
  );

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Failed to fetch orders (${response.status}): ${message}`);
  }

  return response.json() as Promise<Order[]>;
}

export async function updateKitchenOrderStatus(
  orderId: string,
  status: OrderStatus,
  getToken: () => Promise<string | null>,
): Promise<Order> {
  const headers = await getAuthHeaders(getToken);
  const response = await fetch(`${API_BASE_URL}/api/orders/${orderId}/status`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({ status: mapDashboardStatusToApi(status) }),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Failed to update order (${response.status}): ${message}`);
  }

  return response.json() as Promise<Order>;
}

/**
 * Mark delivery order READY and find the nearest available driver via WebSocket dispatch.
 */
export async function dispatchKitchenOrder(
  orderId: string,
  getToken: () => Promise<string | null>,
): Promise<Order> {
  const headers = await getAuthHeaders(getToken);

  let response: Response;
  try {
    response = await fetch(
      `${API_BASE_URL}/api/orders/${orderId}/dispatch`,
      {
        method: 'POST',
        headers,
      },
    );
  } catch {
    throw new Error(
      `Cannot reach API at ${API_BASE_URL}. Is the Nest backend running?`,
    );
  }

  if (!response.ok) {
    let detail = await response.text();
    try {
      const body = JSON.parse(detail) as { message?: string | string[] };
      detail = Array.isArray(body.message)
        ? body.message.join(', ')
        : body.message ?? detail;
    } catch {
      // keep raw text
    }
    throw new Error(
      detail || `Failed to dispatch order (${response.status})`,
    );
  }

  return response.json() as Promise<Order>;
}

export async function fetchKitchenOrderArchive(
  getToken: () => Promise<string | null>,
  filters?: { startDate?: string; endDate?: string },
): Promise<ArchivedOrder[]> {
  const headers = await getAuthHeaders(getToken);
  const params = new URLSearchParams();

  if (filters?.startDate?.trim()) {
    params.set('startDate', filters.startDate.trim());
  }
  if (filters?.endDate?.trim()) {
    params.set('endDate', filters.endDate.trim());
  }

  const query = params.toString();
  const response = await fetch(
    `${API_BASE_URL}/api/orders/kitchen/archive${query ? `?${query}` : ''}`,
    { headers, cache: 'no-store' },
  );

  if (!response.ok) {
    const message = await response.text();
    throw new Error(
      `Failed to fetch order archive (${response.status}): ${message}`,
    );
  }

  return response.json() as Promise<ArchivedOrder[]>;
}

export function mapOrderToKitchenCard(order: Order) {
  const itemsSubtotal = order.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const subtotal =
    typeof order.subtotal === 'number' && order.subtotal > 0
      ? order.subtotal
      : Math.round(itemsSubtotal * 100) / 100;
  const serviceFee =
    typeof order.serviceFee === 'number' && order.serviceFee >= 0
      ? order.serviceFee
      : Math.round(subtotal * 0.1 * 100) / 100;

  return {
    id: order.id,
    customerName: order.customerName ?? 'Customer',
    items: order.items.map((item) => ({
      name: item.name,
      quantity: item.quantity,
      price: item.price,
      participantName: item.participantName ?? null,
    })),
    subtotal,
    serviceFee,
    total: order.totalPrice,
    status: order.status,
    fulfillmentType: order.fulfillmentType ?? 'delivery',
    deliveryAddress: order.deliveryAddress,
    createdAt: order.createdAt,
    kitchenId: order.kitchenId,
    isGroupOrder: Boolean(order.isGroupOrder),
    groupOrderCode: order.groupOrderCode ?? null,
  };
}

export type KitchenOrderCard = ReturnType<typeof mapOrderToKitchenCard>;
