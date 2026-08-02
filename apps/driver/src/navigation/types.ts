import type { DeliveryJob } from '@/types/order';

export type AuthStackParamList = {
  SignIn: undefined;
  SignUp: undefined;
};

export type MainStackParamList = {
  Map: undefined;
  ActiveDelivery: { job: DeliveryJob };
};
