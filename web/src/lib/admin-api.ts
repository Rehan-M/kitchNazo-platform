import type {
  AdminCustomer,
  AdminDriver,
  AdminKitchen,
  AdminOverview,
  AdminUser,
  PendingRegistration,
} from '@/types/admin';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ?? 'http://localhost:3000';

async function getAuthHeaders(
  getToken: () => Promise<string | null>,
): Promise<HeadersInit> {
  const token = await getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function adminFetch<T>(
  path: string,
  getToken: () => Promise<string | null>,
  init?: RequestInit,
): Promise<T> {
  const headers = await getAuthHeaders(getToken);
  const response = await fetch(`${API_BASE_URL}/api/admin${path}`, {
    ...init,
    headers: { ...headers, ...init?.headers },
    cache: 'no-store',
  });

  if (!response.ok) {
    const body = await response.text();
    let message = body;

    try {
      const parsed = JSON.parse(body) as { message?: string | string[] };
      if (typeof parsed.message === 'string') {
        message = parsed.message;
      } else if (Array.isArray(parsed.message)) {
        message = parsed.message.join(', ');
      }
    } catch {
      // keep raw body
    }

    throw new Error(message || `Admin API error (${response.status})`);
  }

  return response.json() as Promise<T>;
}

export async function fetchAdminOverview(
  getToken: () => Promise<string | null>,
): Promise<AdminOverview> {
  return adminFetch<AdminOverview>('/overview', getToken);
}

export async function fetchPendingRegistrations(
  getToken: () => Promise<string | null>,
  search?: string,
): Promise<PendingRegistration[]> {
  const params = new URLSearchParams({ status: 'pending' });
  if (search?.trim()) params.set('search', search.trim());
  return adminFetch<PendingRegistration[]>(`/registrations?${params}`, getToken);
}

export async function approveRegistration(
  registrationId: string,
  getToken: () => Promise<string | null>,
): Promise<void> {
  await adminFetch('/approve-registration', getToken, {
    method: 'POST',
    body: JSON.stringify({ registrationId }),
  });
}

export async function rejectRegistration(
  registrationId: string,
  getToken: () => Promise<string | null>,
  reason?: string,
): Promise<void> {
  await adminFetch('/reject-registration', getToken, {
    method: 'POST',
    body: JSON.stringify({ registrationId, reason }),
  });
}

export async function fetchAdminUsers(
  getToken: () => Promise<string | null>,
  search?: string,
): Promise<AdminUser[]> {
  const params = search?.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
  return adminFetch<AdminUser[]>(`/entities/users${params}`, getToken);
}

export async function fetchAdminCustomers(
  getToken: () => Promise<string | null>,
  search?: string,
): Promise<AdminCustomer[]> {
  const params = search?.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
  return adminFetch<AdminCustomer[]>(`/entities/customers${params}`, getToken);
}

export async function fetchAdminKitchens(
  getToken: () => Promise<string | null>,
  search?: string,
): Promise<AdminKitchen[]> {
  const params = search?.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
  return adminFetch<AdminKitchen[]>(`/entities/kitchens${params}`, getToken);
}

export async function fetchAdminDrivers(
  getToken: () => Promise<string | null>,
  search?: string,
): Promise<AdminDriver[]> {
  const params = search?.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
  return adminFetch<AdminDriver[]>(`/entities/drivers${params}`, getToken);
}

export async function setUserSuspended(
  userId: string,
  suspended: boolean,
  getToken: () => Promise<string | null>,
): Promise<void> {
  await adminFetch(`/entities/users/${userId}/suspend`, getToken, {
    method: 'PATCH',
    body: JSON.stringify({ suspended }),
  });
}

export async function setKitchenSuspended(
  kitchenId: string,
  suspended: boolean,
  getToken: () => Promise<string | null>,
): Promise<void> {
  await adminFetch(`/entities/kitchens/${kitchenId}/suspend`, getToken, {
    method: 'PATCH',
    body: JSON.stringify({ suspended }),
  });
}

export async function setDriverSuspended(
  driverId: string,
  suspended: boolean,
  getToken: () => Promise<string | null>,
): Promise<void> {
  await adminFetch(`/entities/drivers/${driverId}/suspend`, getToken, {
    method: 'PATCH',
    body: JSON.stringify({ suspended }),
  });
}
