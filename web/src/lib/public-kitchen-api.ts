import type { Kitchen } from '@/constants/kitchen-catalog';
import type { GeoCoordinate } from '@/lib/geo';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ?? 'http://localhost:3000';

export type KitchenImagesProfile = {
  kitchenId: string;
  kitchenImages: string[];
  mainImageUrl: string | null;
  updatedAt?: string;
};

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

function hasValidGeoLocation(location: GeoCoordinate): boolean {
  return (
    Number.isFinite(location.latitude) &&
    Number.isFinite(location.longitude) &&
    !(location.latitude === 0 && location.longitude === 0)
  );
}

function resolveKitchenLocation(
  apiKitchen: ApiKitchen | undefined,
  fallback: GeoCoordinate,
): GeoCoordinate {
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

function apiKitchenToStorefrontKitchen(
  apiKitchen: ApiKitchen,
  imageProfiles: KitchenImagesProfile[],
): Kitchen | null {
  if (!apiKitchen.externalKitchenId || apiKitchen.isSuspended || !apiKitchen.isActive) {
    return null;
  }

  const location = resolveKitchenLocation(apiKitchen, {
    latitude: 0,
    longitude: 0,
  });

  if (!hasValidGeoLocation(location)) {
    return null;
  }

  const imageProfile = imageProfiles.find(
    (profile) => profile.kitchenId === apiKitchen.externalKitchenId,
  );

  const mainImageUrl =
    resolveKitchenImageUrl(imageProfile?.mainImageUrl) ??
    resolveKitchenImageUrl(apiKitchen.mainImageUrl) ??
    null;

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
    mainImageUrl,
    kitchenImages:
      imageProfile?.kitchenImages
        .map((url) => resolveKitchenImageUrl(url))
        .filter((url): url is string => Boolean(url)) ?? [],
  };
}

export function resolveKitchenImageUrl(url: string | null | undefined): string | null {
  if (!url?.trim()) return null;

  try {
    const parsed = new URL(url);

    if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
      return `${API_BASE_URL}${parsed.pathname}`;
    }

    return url;
  } catch {
    return url;
  }
}

export async function fetchBackendKitchens(): Promise<ApiKitchen[]> {
  const response = await fetch(`${API_BASE_URL}/api/kitchens`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch kitchens (${response.status})`);
  }

  return response.json() as Promise<ApiKitchen[]>;
}

export async function fetchKitchenImageProfiles(): Promise<KitchenImagesProfile[]> {
  const response = await fetch(`${API_BASE_URL}/api/kitchen/images`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch kitchen images (${response.status})`);
  }

  return response.json() as Promise<KitchenImagesProfile[]>;
}

export function mergeKitchenCatalog(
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
    .map((kitchen) => apiKitchenToStorefrontKitchen(kitchen, imageProfiles))
    .filter((kitchen): kitchen is Kitchen => kitchen !== null);

  return [...mergedCatalog, ...appendedKitchens].filter((kitchen) =>
    hasValidGeoLocation(kitchen.location),
  );
}

export async function loadStorefrontKitchens(catalog: Kitchen[]): Promise<Kitchen[]> {
  try {
    const [apiKitchens, imageProfiles] = await Promise.all([
      fetchBackendKitchens(),
      fetchKitchenImageProfiles(),
    ]);

    return mergeKitchenCatalog(catalog, apiKitchens, imageProfiles);
  } catch {
    return catalog;
  }
}
