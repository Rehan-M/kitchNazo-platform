import { apiFetch } from '@/lib/api-client';

export type KitchenImagesProfile = {
  kitchenId: string;
  kitchenImages: string[];
  mainImageUrl: string | null;
  updatedAt?: string;
};

export async function fetchAllKitchenImages(
  timeoutMs = 30_000,
): Promise<KitchenImagesProfile[]> {
  const response = await apiFetch('/kitchen/images', undefined, timeoutMs);

  if (!response.ok) {
    throw new Error(`Failed to fetch kitchen images (${response.status})`);
  }

  return response.json() as Promise<KitchenImagesProfile[]>;
}

export async function fetchKitchenImages(
  kitchenId: string,
): Promise<KitchenImagesProfile | null> {
  const response = await apiFetch(
    `/kitchen/images?kitchenId=${encodeURIComponent(kitchenId)}`,
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch kitchen images (${response.status})`);
  }

  const data = (await response.json()) as KitchenImagesProfile[];
  return data[0] ?? null;
}
