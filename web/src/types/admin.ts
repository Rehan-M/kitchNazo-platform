export type AdminOverview = {
  pendingRegistrations: number;
  activeKitchens: number;
  activeDrivers: number;
  totalUsers: number;
  suspendedUsers: number;
};

export type PendingRegistration = {
  id: string;
  type: 'kitchen_owner' | 'driver';
  status: 'pending' | 'approved' | 'rejected';
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  applicationData: Record<string, unknown>;
  /** Explicit compliance fields for kitchen-owner review */
  foodHandlingCertificateUrl?: string | null;
  agreedToTerms?: boolean;
  vendorAgreementSignedAt?: string | null;
  createdAt: string;
};

export type AdminUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  role: string;
  clerkUserId: string | null;
  isSuspended: boolean;
  createdAt: string;
};

export type AdminCustomer = {
  id: string;
  userId: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  clerkUserId: string | null;
  isSuspended: boolean;
  createdAt: string;
};

export type AdminKitchen = {
  id: string;
  externalKitchenId: string | null;
  name: string;
  city: string;
  address: string;
  ownerEmail: string | null;
  isActive: boolean;
  isSuspended: boolean;
  isOpen: boolean;
  createdAt: string;
};

export type AdminDriver = {
  id: string;
  userId: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  vehicleMake: string;
  vehicleModel: string;
  licensePlate: string;
  clerkUserId: string | null;
  isActive: boolean;
  isSuspended: boolean;
  createdAt: string;
};

export type EntityTab = 'kitchens' | 'drivers' | 'customers' | 'users';

export function formatUserRole(role: string): string {
  switch (role) {
    case 'kitchen_owner':
      return 'Kitchen Owner';
    case 'driver':
      return 'Driver';
    case 'customer':
      return 'Customer';
    case 'admin':
      return 'Admin';
    default:
      return role.replace(/_/g, ' ');
  }
}
