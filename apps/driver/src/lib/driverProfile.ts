import type { DriverProfile, VehicleType } from '@/types/driver';

type ClerkUserLike = {
  id: string;
  fullName?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  primaryEmailAddress?: { emailAddress: string } | null;
  primaryPhoneNumber?: { phoneNumber: string } | null;
  unsafeMetadata?: Record<string, unknown> | null;
};

type DriverMetadata = {
  phone?: string;
  vehicleType?: VehicleType;
  licensePlate?: string;
  role?: string;
};

/**
 * Build the in-app DriverProfile from the active Clerk user + unsafeMetadata.
 */
export function buildDriverProfileFromClerk(
  user: ClerkUserLike | null | undefined,
): DriverProfile | null {
  if (!user) return null;

  const meta = (user.unsafeMetadata ?? {}) as DriverMetadata;
  const fullName =
    user.fullName?.trim() ||
    [user.firstName, user.lastName].filter(Boolean).join(' ').trim() ||
    'Driver';

  return {
    id: user.id,
    clerkUserId: user.id,
    fullName,
    email: user.primaryEmailAddress?.emailAddress ?? '',
    phone: meta.phone?.trim() || user.primaryPhoneNumber?.phoneNumber || '',
    vehicleType: meta.vehicleType ?? 'Car',
    licensePlate: meta.licensePlate?.trim().toUpperCase() || '',
    role: 'driver',
    isOnline: true,
  };
}

export function splitFullName(fullName: string): {
  firstName: string;
  lastName: string;
} {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return { firstName: 'Driver', lastName: '' };
  }
  if (parts.length === 1) {
    return { firstName: parts[0], lastName: '' };
  }
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' '),
  };
}
