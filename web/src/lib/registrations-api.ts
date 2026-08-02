const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ?? 'http://localhost:3000';

export type RegistrationType = 'kitchen_owner' | 'driver';

export type KitchenApplicationData = {
  kitchenName: string;
  fullAddress: string;
  /** Dedicated business contact email for the kitchen */
  contactEmail: string;
  description?: string;
  /** Applicant confirms government-approved food handling certification */
  hasFoodHandlingCertificate: boolean;
  /** Applicant agrees to the Kitchen Vendor Agreement at apply time */
  agreedToTerms: boolean;
  /** ISO timestamp recorded when the applicant accepted the Vendor Agreement */
  vendorAgreementSignedAt?: string | null;
  /** Set by the server after certificate upload */
  foodHandlingCertificateUrl?: string | null;
  /** Populated by the server after geocoding */
  address?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
};

export type DriverApplicationData = {
  vehicleMake: string;
  vehicleModel: string;
  licensePlate: string;
};

export type SubmitRegistrationInput = {
  type: RegistrationType;
  firstName: string;
  lastName: string;
  phone?: string;
  applicationData: KitchenApplicationData | DriverApplicationData;
};

export type SubmitKitchenOwnerRegistrationInput = {
  firstName: string;
  lastName: string;
  phone?: string;
  applicationData: Omit<
    KitchenApplicationData,
    'foodHandlingCertificateUrl' | 'address' | 'city' | 'latitude' | 'longitude'
  >;
  certificateFile: File;
};

export type MyRegistrationStatus = {
  hasPending: boolean;
  registration: {
    id: string;
    type: RegistrationType;
    status: string;
    createdAt: string;
  } | null;
};

function parseErrorMessage(body: string, fallback: string): string {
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

  return message || fallback;
}

async function registrationFetch<T>(
  path: string,
  getToken: () => Promise<string | null>,
  init?: RequestInit,
): Promise<T> {
  const token = await getToken();
  const response = await fetch(`${API_BASE_URL}/api/registrations${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      parseErrorMessage(body, `Registration API error (${response.status})`),
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export async function fetchMyRegistrationStatus(
  getToken: () => Promise<string | null>,
): Promise<MyRegistrationStatus> {
  return registrationFetch<MyRegistrationStatus>('/mine', getToken);
}

export async function cancelMyPendingRegistration(
  getToken: () => Promise<string | null>,
): Promise<void> {
  await registrationFetch<void>('/mine', getToken, { method: 'DELETE' });
}

/** Driver (JSON) registration */
export async function submitRegistration(
  input: SubmitRegistrationInput,
  getToken: () => Promise<string | null>,
): Promise<void> {
  const token = await getToken();

  const response = await fetch(`${API_BASE_URL}/api/registrations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      parseErrorMessage(body, `Registration failed (${response.status})`),
    );
  }
}

/** Kitchen owner multipart registration (certificate only at apply time) */
export async function submitKitchenOwnerRegistration(
  input: SubmitKitchenOwnerRegistrationInput,
  getToken: () => Promise<string | null>,
): Promise<void> {
  const token = await getToken();
  const formData = new FormData();

  formData.append('type', 'kitchen_owner');
  formData.append('firstName', input.firstName);
  formData.append('lastName', input.lastName);
  if (input.phone) {
    formData.append('phone', input.phone);
  }
  formData.append('applicationData', JSON.stringify(input.applicationData));
  formData.append('certificate', input.certificateFile);

  const response = await fetch(`${API_BASE_URL}/api/registrations`, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      parseErrorMessage(body, `Registration failed (${response.status})`),
    );
  }
}
