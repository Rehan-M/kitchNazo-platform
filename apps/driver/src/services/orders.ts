import { API_BASE_URL, USE_MOCK_SERVICES } from '@/config/api';
import type { DeliveryJob } from '@/types/order';

async function authHeaders(token: string): Promise<HeadersInit> {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

/** Accept a ready-for-pickup job. */
export async function acceptDeliveryJob(
  _driverId: string,
  orderId: string,
  token: string,
): Promise<Partial<DeliveryJob>> {
  if (USE_MOCK_SERVICES) {
    await delay(400);
    return { id: orderId, status: 'OUT_FOR_DELIVERY' };
  }

  const response = await fetch(
    `${API_BASE_URL}/drivers/me/orders/${orderId}/accept`,
    {
      method: 'PATCH',
      headers: await authHeaders(token),
    },
  );

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(detail || 'Unable to accept this delivery.');
  }

  return (await response.json()) as Partial<DeliveryJob>;
}

/** Confirm pickup at the kitchen → PATCH /orders/:id/pickup */
export async function confirmPickup(
  _driverId: string,
  orderId: string,
  token: string,
): Promise<void> {
  if (USE_MOCK_SERVICES) {
    await delay(350);
    return;
  }

  const response = await fetch(`${API_BASE_URL}/orders/${orderId}/pickup`, {
    method: 'PATCH',
    headers: await authHeaders(token),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(detail || 'Unable to confirm pickup.');
  }
}

/** Confirm drop-off → PATCH /orders/:id/deliver (frees driver) */
export async function confirmDelivery(
  _driverId: string,
  orderId: string,
  token: string,
): Promise<void> {
  if (USE_MOCK_SERVICES) {
    await delay(350);
    return;
  }

  const response = await fetch(`${API_BASE_URL}/orders/${orderId}/deliver`, {
    method: 'PATCH',
    headers: await authHeaders(token),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(detail || 'Unable to confirm delivery.');
  }
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
