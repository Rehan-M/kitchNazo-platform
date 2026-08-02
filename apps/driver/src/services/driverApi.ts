import { API_BASE_URL, API_ORIGIN } from '@/config/api';
import type { VehicleType } from '@/types/driver';

export type DriverBackendSyncPayload = {
  vehicleType: VehicleType;
  licensePlate: string;
  phone: string;
  fullName: string;
};

export { API_BASE_URL, API_ORIGIN };

/**
 * Sync driver identity + vehicle details to NestJS after Clerk verification.
 */
export async function syncDriverToBackend(
  token: string,
  driverDetails: DriverBackendSyncPayload,
): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/drivers/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      fullName: driverDetails.fullName.trim(),
      phoneNumber: driverDetails.phone.trim(),
      vehicleType: driverDetails.vehicleType,
      licensePlate: driverDetails.licensePlate.trim().toUpperCase(),
    }),
  });

  if (!response.ok) {
    let detail = '';
    try {
      const body = (await response.json()) as { message?: string | string[] };
      detail = Array.isArray(body.message)
        ? body.message.join(', ')
        : body.message ?? '';
    } catch {
      detail = await response.text().catch(() => '');
    }

    throw new Error(
      detail || `Driver registration failed (${response.status}).`,
    );
  }
}

/**
 * Push live GPS so the kitchen dispatch engine can find this driver.
 * Creates the driver row if registration was skipped.
 */
export async function syncDriverLocation(
  token: string,
  latitude: number,
  longitude: number,
): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/drivers/location`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ latitude, longitude }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(detail || `Location sync failed (${response.status})`);
  }
}
