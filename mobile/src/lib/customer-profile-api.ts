import { apiFetch, ApiRequestError } from '@/lib/api-client';
import { getAuthenticatedHeaders } from '@/lib/clerk-auth';

export type CustomerProfile = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
};

export type UpsertCustomerProfileInput = {
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
};

type GetToken = (options?: { template?: string }) => Promise<string | null>;

function parseProfile(payload: unknown): CustomerProfile {
  if (!payload || typeof payload !== 'object') {
    throw new ApiRequestError('Invalid profile response.');
  }

  const row = payload as Record<string, unknown>;
  return {
    id: typeof row.id === 'string' ? row.id : '',
    email: typeof row.email === 'string' ? row.email : '',
    firstName: typeof row.firstName === 'string' ? row.firstName : '',
    lastName: typeof row.lastName === 'string' ? row.lastName : '',
    phone: typeof row.phone === 'string' ? row.phone : null,
    address: typeof row.address === 'string' ? row.address : null,
    latitude: typeof row.latitude === 'number' ? row.latitude : null,
    longitude: typeof row.longitude === 'number' ? row.longitude : null,
  };
}

/** GET /users/me/profile — may 404 if the customer has never saved an address. */
export async function fetchCustomerProfile(
  getToken: GetToken,
): Promise<CustomerProfile | null> {
  const headers = await getAuthenticatedHeaders(getToken);
  const response = await apiFetch('/users/me/profile', { headers });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new ApiRequestError(
      detail || `Failed to load profile (${response.status}).`,
    );
  }

  return parseProfile(await response.json());
}

/** PATCH /users/me/profile — upsert delivery address + optional coords. */
export async function upsertCustomerProfile(
  getToken: GetToken,
  input: UpsertCustomerProfileInput,
): Promise<CustomerProfile> {
  const headers = await getAuthenticatedHeaders(getToken);
  const body: Record<string, unknown> = {
    address: input.address.trim(),
  };

  if (input.latitude != null && Number.isFinite(input.latitude)) {
    body.latitude = input.latitude;
  }
  if (input.longitude != null && Number.isFinite(input.longitude)) {
    body.longitude = input.longitude;
  }
  if (input.firstName?.trim()) body.firstName = input.firstName.trim();
  if (input.lastName?.trim()) body.lastName = input.lastName.trim();
  if (input.email?.trim()) body.email = input.email.trim();
  if (input.phone?.trim()) body.phone = input.phone.trim();

  const response = await apiFetch('/users/me/profile', {
    method: 'PATCH',
    headers,
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    let detail = '';
    try {
      const json = (await response.json()) as { message?: string | string[] };
      detail = Array.isArray(json.message)
        ? json.message.join(', ')
        : json.message ?? '';
    } catch {
      detail = await response.text().catch(() => '');
    }
    throw new ApiRequestError(
      detail || `Failed to save profile (${response.status}).`,
    );
  }

  return parseProfile(await response.json());
}
