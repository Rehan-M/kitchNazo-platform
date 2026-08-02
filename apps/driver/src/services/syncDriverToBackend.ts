import { API_BASE_URL } from '@/config/api';
import type { VehicleType } from '@/types/driver';
import {
  syncDriverToBackend as syncDriverToBackendImpl,
  type DriverBackendSyncPayload as Payload,
} from './driverApi';

export type DriverBackendSyncPayload = Payload;

/** @deprecated Prefer `@/services/driverApi` — kept for SignUpScreen imports. */
export async function syncDriverToBackend(
  token: string,
  driverDetails: {
    vehicleType: VehicleType;
    licensePlate: string;
    phone: string;
    fullName: string;
  },
): Promise<void> {
  return syncDriverToBackendImpl(token, driverDetails);
}

// Silence unused if tree-shaken oddly on Metro
void API_BASE_URL;
