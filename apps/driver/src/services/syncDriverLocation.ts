import { syncDriverLocation as syncDriverLocationImpl } from './driverApi';

/** @deprecated Prefer `@/services/driverApi`. */
export async function syncDriverLocation(
  token: string,
  latitude: number,
  longitude: number,
): Promise<void> {
  return syncDriverLocationImpl(token, latitude, longitude);
}
