import { apiFetch } from '@/lib/api-client';
import type { MenuItem, Promotion } from '@/types/menu';

export async function fetchMenuItems(kitchenId: string): Promise<MenuItem[]> {
  const response = await apiFetch(
    `/menu-items?kitchenId=${encodeURIComponent(kitchenId)}&activeOnly=true`,
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch menu (${response.status})`);
  }

  return response.json() as Promise<MenuItem[]>;
}

export async function fetchPromotions(kitchenId: string): Promise<Promotion[]> {
  const response = await apiFetch(
    `/promotions?kitchenId=${encodeURIComponent(kitchenId)}&activeOnly=true`,
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch promotions (${response.status})`);
  }

  return response.json() as Promise<Promotion[]>;
}
