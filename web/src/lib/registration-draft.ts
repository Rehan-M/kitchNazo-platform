export type RegistrationRole = 'kitchen_owner' | 'driver';

export type RegistrationDraft = {
  role: RegistrationRole;
  fullKitchenAddress?: string;
};

const STORAGE_KEY = 'kitchenazo_registration_draft';

export function saveRegistrationDraft(draft: RegistrationDraft): void {
  if (typeof window === 'undefined') return;
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
}

export function loadRegistrationDraft(): RegistrationDraft | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as RegistrationDraft;
  } catch {
    return null;
  }
}

export function clearRegistrationDraft(): void {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem(STORAGE_KEY);
}

export function inferRoleFromRedirect(redirectUrl: string): RegistrationRole | null {
  if (redirectUrl.includes('/apply/kitchen-owner')) return 'kitchen_owner';
  if (redirectUrl.includes('/apply/driver')) return 'driver';
  return null;
}
