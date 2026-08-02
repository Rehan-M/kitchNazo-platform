export type VehicleType = 'Car' | 'Bike' | 'Scooter';

export type DriverSignUpPayload = {
  fullName: string;
  email: string;
  phone: string;
  vehicleType: VehicleType;
  licensePlate: string;
  password: string;
};

export type DriverProfile = {
  id: string;
  clerkUserId: string;
  fullName: string;
  email: string;
  phone: string;
  vehicleType: VehicleType;
  licensePlate: string;
  role: 'driver';
  isOnline: boolean;
};
