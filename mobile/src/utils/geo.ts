type Coordinate = {
  latitude: number;
  longitude: number;
};

export function getDistanceKm(from: Coordinate, to: Coordinate): number {
  const earthRadiusKm = 6371;
  const latDelta = ((to.latitude - from.latitude) * Math.PI) / 180;
  const lonDelta = ((to.longitude - from.longitude) * Math.PI) / 180;
  const fromLat = (from.latitude * Math.PI) / 180;
  const toLat = (to.latitude * Math.PI) / 180;

  const a =
    Math.sin(latDelta / 2) * Math.sin(latDelta / 2) +
    Math.cos(fromLat) *
      Math.cos(toLat) *
      Math.sin(lonDelta / 2) *
      Math.sin(lonDelta / 2);

  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function filterKitchensByRadius<T extends { location: Coordinate }>(
  kitchens: T[],
  center: Coordinate,
  radiusKm: number,
): T[] {
  return kitchens.filter(
    (kitchen) => getDistanceKm(center, kitchen.location) <= radiusKm,
  );
}

/** Approximate latitudeDelta for a given search radius (used to zoom the map). */
export function getDeltaForRadiusKm(radiusKm: number): number {
  if (radiusKm <= 10) return 0.18;
  if (radiusKm <= 25) return 0.42;
  if (radiusKm <= 50) return 0.85;
  return 1.6;
}

export function getRegionForCoordinates(
  coordinates: Coordinate[],
  fallback: Coordinate,
) {
  if (coordinates.length === 0) {
    return {
      latitude: fallback.latitude,
      longitude: fallback.longitude,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    };
  }

  let minLat = coordinates[0].latitude;
  let maxLat = coordinates[0].latitude;
  let minLon = coordinates[0].longitude;
  let maxLon = coordinates[0].longitude;

  for (const coordinate of coordinates) {
    minLat = Math.min(minLat, coordinate.latitude);
    maxLat = Math.max(maxLat, coordinate.latitude);
    minLon = Math.min(minLon, coordinate.longitude);
    maxLon = Math.max(maxLon, coordinate.longitude);
  }

  const latitudeDelta = Math.max((maxLat - minLat) * 1.6, 0.02);
  const longitudeDelta = Math.max((maxLon - minLon) * 1.6, 0.02);

  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLon + maxLon) / 2,
    latitudeDelta,
    longitudeDelta,
  };
}
