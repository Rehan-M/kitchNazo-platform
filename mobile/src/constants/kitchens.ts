export type KitchenPickupInfo = {
  name: string;
  address: string;
  pickupReadyMinutes: string;
};

export const KITCHEN_PICKUP_LOCATIONS: Record<string, KitchenPickupInfo> = {
  '1': {
    name: 'ROZ & NAZ',
    address: '45 King St W, Hamilton, ON',
    pickupReadyMinutes: '10-15 min',
  },
  '2': {
    name: 'Hamilton Burger Co.',
    address: '220 James St N, Hamilton, ON',
    pickupReadyMinutes: '12-18 min',
  },
  '3': {
    name: 'Sakura Sushi Bar',
    address: '88 York Blvd, Hamilton, ON',
    pickupReadyMinutes: '15-20 min',
  },
  default: {
    name: 'Kitchen',
    address: 'Hamilton, ON',
    pickupReadyMinutes: '10-15 min',
  },
};

export function getKitchenPickupInfo(kitchenId: string): KitchenPickupInfo {
  return KITCHEN_PICKUP_LOCATIONS[kitchenId] ?? KITCHEN_PICKUP_LOCATIONS.default;
}
