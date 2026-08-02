export type LatLng = {
  lat: number;
  lng: number;
};

export type GeoCoordinate = {
  latitude: number;
  longitude: number;
};

/** Haversine distance in kilometres. */
export function getDistanceKm(from: GeoCoordinate, to: GeoCoordinate): number {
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

export function filterKitchensByRadius<T extends { location: GeoCoordinate }>(
  kitchens: T[],
  center: LatLng,
  radiusKm: number,
): T[] {
  const origin: GeoCoordinate = {
    latitude: center.lat,
    longitude: center.lng,
  };

  return kitchens.filter(
    (kitchen) => getDistanceKm(origin, kitchen.location) <= radiusKm,
  );
}

export function radiusToMapZoom(radiusKm: number): number {
  if (radiusKm <= 10) return 11;
  if (radiusKm <= 25) return 10;
  if (radiusKm <= 50) return 9;
  return 8;
}
