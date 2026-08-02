/** Catalog pin locations (matches mobile/web kitchen catalog). */
export const CATALOG_KITCHEN_LOCATIONS: Record<
  string,
  { latitude: number; longitude: number; address: string }
> = {
  '1': {
    latitude: 43.2557,
    longitude: -79.8711,
    address: '45 King St W, Hamilton, ON',
  },
  '2': {
    latitude: 43.26,
    longitude: -79.88,
    address: '220 James St N, Hamilton, ON',
  },
  '3': {
    latitude: 43.25,
    longitude: -79.86,
    address: '88 York Blvd, Hamilton, ON',
  },
  '4': {
    latitude: 43.258,
    longitude: -79.865,
    address: 'Hamilton, ON',
  },
  '5': {
    latitude: 43.252,
    longitude: -79.875,
    address: '128 King St W, Hamilton, ON',
  },
  '6': {
    latitude: 43.257,
    longitude: -79.885,
    address: 'Hamilton, ON',
  },
  '7': {
    latitude: 43.253,
    longitude: -79.868,
    address: 'Hamilton, ON',
  },
  '8': {
    latitude: 43.261,
    longitude: -79.872,
    address: 'Hamilton, ON',
  },
};

/** Downtown Hamilton fallback when a kitchen has no coords and is not in the catalog. */
export const HAMILTON_FALLBACK_LOCATION = {
  latitude: 43.2557,
  longitude: -79.8711,
};

export function resolveKitchenCoordinates(input: {
  externalKitchenId?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}): { latitude: number; longitude: number; fromFallback: boolean } {
  if (
    typeof input.latitude === 'number' &&
    typeof input.longitude === 'number' &&
    Number.isFinite(input.latitude) &&
    Number.isFinite(input.longitude) &&
    !(input.latitude === 0 && input.longitude === 0)
  ) {
    return {
      latitude: input.latitude,
      longitude: input.longitude,
      fromFallback: false,
    };
  }

  const catalog =
    input.externalKitchenId != null
      ? CATALOG_KITCHEN_LOCATIONS[input.externalKitchenId]
      : undefined;

  if (catalog) {
    return {
      latitude: catalog.latitude,
      longitude: catalog.longitude,
      fromFallback: true,
    };
  }

  return { ...HAMILTON_FALLBACK_LOCATION, fromFallback: true };
}
