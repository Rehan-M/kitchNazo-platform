import type { Kitchen } from '@/constants/kitchen-catalog';
import { apiFetch } from '@/lib/api-client';
import type { KitchenImagesProfile } from '@/lib/kitchen-images-api';
import { resolveKitchenImageUrl } from '@/lib/resolve-image-url';

type ApiKitchen = {
  id: string;
  name: string;
  externalKitchenId: string | null;
  isOpen: boolean;
  isActive: boolean;
  isSuspended?: boolean;
  city?: string;
  address?: string;
  latitude?: number | null;
  longitude?: number | null;
  mainImageUrl?: string | null;
};

function hasValidGeoLocation(location: Kitchen['location']): boolean {
  return (
    Number.isFinite(location.latitude) &&
    Number.isFinite(location.longitude) &&
    !(location.latitude === 0 && location.longitude === 0)
  );
}

function resolveKitchenLocation(
  apiKitchen: ApiKitchen | undefined,
  fallback: Kitchen['location'],
): Kitchen['location'] {
  if (
    apiKitchen &&
    Number.isFinite(apiKitchen.latitude) &&
    Number.isFinite(apiKitchen.longitude)
  ) {
    return {
      latitude: apiKitchen.latitude as number,
      longitude: apiKitchen.longitude as number,
    };
  }

  return fallback;
}

function buildTags(apiKitchen: ApiKitchen): string {
  const parts = [apiKitchen.city, apiKitchen.address].filter(Boolean);
  return parts.length > 0 ? parts.join(' • ') : 'Local home kitchen';
}

export async function fetchBackendKitchens(
  timeoutMs = 30_000,
): Promise<ApiKitchen[]> {
  const response = await apiFetch('/kitchens', undefined, timeoutMs);

  if (!response.ok) {
    throw new Error(`Failed to fetch kitchens (${response.status})`);
  }

  return response.json() as Promise<ApiKitchen[]>;
}

export function mergeStorefrontKitchens(
  catalog: Kitchen[],
  apiKitchens: ApiKitchen[],
  imageProfiles: KitchenImagesProfile[],
): Kitchen[] {
  const apiByExternalId = new Map(
    apiKitchens
      .filter((kitchen) => kitchen.externalKitchenId)
      .map((kitchen) => [kitchen.externalKitchenId as string, kitchen]),
  );

  const imagesByKitchenId = new Map(
    imageProfiles.map((profile) => [profile.kitchenId, profile]),
  );

  const catalogIds = new Set(catalog.map((kitchen) => kitchen.id));

  const mergedCatalog = catalog.map((kitchen) => {
    const apiKitchen = apiByExternalId.get(kitchen.id);
    const imageProfile = imagesByKitchenId.get(kitchen.id);

    const mainImageUrl =
      resolveKitchenImageUrl(imageProfile?.mainImageUrl) ??
      resolveKitchenImageUrl(apiKitchen?.mainImageUrl) ??
      kitchen.mainImageUrl ??
      null;

    return {
      ...kitchen,
      name: apiKitchen?.name ?? kitchen.name,
      tags: apiKitchen ? buildTags(apiKitchen) : kitchen.tags,
      isOpen: apiKitchen ? apiKitchen.isOpen : kitchen.isOpen,
      location: resolveKitchenLocation(apiKitchen, kitchen.location),
      mainImageUrl,
      kitchenImages:
        imageProfile?.kitchenImages
          .map((url) => resolveKitchenImageUrl(url))
          .filter((url): url is string => Boolean(url)) ?? kitchen.kitchenImages,
    };
  });

  const appendedKitchens = apiKitchens
    .filter(
      (kitchen) =>
        kitchen.externalKitchenId &&
        !catalogIds.has(kitchen.externalKitchenId) &&
        kitchen.isActive &&
        !kitchen.isSuspended,
    )
    .map((apiKitchen) => {
      const location = resolveKitchenLocation(apiKitchen, {
        latitude: 0,
        longitude: 0,
      });

      if (!hasValidGeoLocation(location) || !apiKitchen.externalKitchenId) {
        return null;
      }

      const imageProfile = imagesByKitchenId.get(apiKitchen.externalKitchenId);

      return {
        id: apiKitchen.externalKitchenId,
        name: apiKitchen.name,
        tags: buildTags(apiKitchen),
        foodTypes: [],
        kitchenTypes: ['Local'],
        delivery: '20-30 min',
        rating: 'New',
        imageColor: '#E85D04',
        location,
        isOpen: apiKitchen.isOpen,
        mainImageUrl:
          resolveKitchenImageUrl(imageProfile?.mainImageUrl) ??
          resolveKitchenImageUrl(apiKitchen.mainImageUrl) ??
          null,
        kitchenImages:
          imageProfile?.kitchenImages
            .map((url) => resolveKitchenImageUrl(url))
            .filter((url): url is string => Boolean(url)) ?? [],
      } satisfies Kitchen;
    })
    .filter((kitchen): kitchen is Kitchen => kitchen !== null);

  return [...mergedCatalog, ...appendedKitchens].filter((kitchen) =>
    hasValidGeoLocation(kitchen.location),
  );
}
