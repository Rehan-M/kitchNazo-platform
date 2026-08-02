import { API_BASE_URL, USE_MOCK_SERVICES } from '@/config/api';
import type { KitchenMarker } from '@/types/kitchen';

/** Catalog pins — used when the API kitchen has no lat/lng yet. */
const CATALOG_COORDS: Record<string, { latitude: number; longitude: number }> = {
  '1': { latitude: 43.2557, longitude: -79.8711 },
  '2': { latitude: 43.26, longitude: -79.88 },
  '3': { latitude: 43.25, longitude: -79.86 },
  '4': { latitude: 43.258, longitude: -79.865 },
  '5': { latitude: 43.252, longitude: -79.875 },
  '6': { latitude: 43.257, longitude: -79.885 },
  '7': { latitude: 43.253, longitude: -79.868 },
  '8': { latitude: 43.261, longitude: -79.872 },
};

const MOCK_KITCHENS: KitchenMarker[] = [
  {
    id: '1',
    name: 'ROZ & NAZ',
    address: '45 King St W, Hamilton, ON',
    latitude: 43.2557,
    longitude: -79.8711,
    isOpen: true,
  },
  {
    id: '2',
    name: 'Hamilton Burger Co.',
    address: '220 James St N, Hamilton, ON',
    latitude: 43.26,
    longitude: -79.88,
    isOpen: true,
  },
  {
    id: '3',
    name: 'Sakura Sushi Bar',
    address: '88 York Blvd, Hamilton, ON',
    latitude: 43.25,
    longitude: -79.86,
    isOpen: true,
  },
  {
    id: '5',
    name: 'Spice Route Kitchen',
    address: '128 King St W, Hamilton, ON',
    latitude: 43.252,
    longitude: -79.875,
    isOpen: true,
  },
];

function toNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function resolveCoords(input: {
  id?: string;
  externalKitchenId?: string | null;
  latitude?: unknown;
  longitude?: unknown;
  location?: { latitude?: unknown; longitude?: unknown } | null;
}): { latitude: number; longitude: number } | null {
  const nestedLat = toNumber(input.location?.latitude);
  const nestedLng = toNumber(input.location?.longitude);
  const lat = toNumber(input.latitude) ?? nestedLat;
  const lng = toNumber(input.longitude) ?? nestedLng;

  if (
    lat != null &&
    lng != null &&
    !(lat === 0 && lng === 0)
  ) {
    return { latitude: lat, longitude: lng };
  }

  const catalogKey = String(input.externalKitchenId ?? input.id ?? '');
  const catalog = CATALOG_COORDS[catalogKey];
  return catalog ?? null;
}

/** Live kitchens for the driver discovery map. */
export async function fetchLiveKitchens(): Promise<KitchenMarker[]> {
  if (USE_MOCK_SERVICES) {
    await delay(350);
    return MOCK_KITCHENS;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/kitchens`);
    if (!response.ok) {
      throw new Error('Unable to load kitchens.');
    }

    const payload = (await response.json()) as Array<{
      id?: string;
      externalKitchenId?: string | null;
      name: string;
      address?: string;
      city?: string;
      latitude?: number | string | null;
      longitude?: number | string | null;
      location?: { latitude?: number; longitude?: number } | null;
      isOpen?: boolean;
      isActive?: boolean;
      isSuspended?: boolean;
    }>;

    const mapped = payload
      .filter((kitchen) => kitchen.isActive !== false && !kitchen.isSuspended)
      .map((kitchen) => {
        const coords = resolveCoords(kitchen);
        if (!coords) return null;

        return {
          id: String(kitchen.externalKitchenId ?? kitchen.id),
          name: kitchen.name,
          address: [kitchen.address, kitchen.city].filter(Boolean).join(', ') ||
            'Address unavailable',
          latitude: coords.latitude,
          longitude: coords.longitude,
          isOpen: kitchen.isOpen !== false,
        } satisfies KitchenMarker;
      })
      .filter((kitchen): kitchen is KitchenMarker => kitchen !== null);

    if (mapped.length > 0) {
      return mapped;
    }
  } catch (err) {
    console.warn('[kitchens] live fetch failed, using catalog pins', err);
  }

  return MOCK_KITCHENS;
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
