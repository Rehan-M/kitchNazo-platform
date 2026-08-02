/** Order types shared with the NestJS API contract. */

export type OrderStatus = 'New' | 'Preparing' | 'Ready';

export type FulfillmentType = 'delivery' | 'pickup';

export type OrderItem = {
  menuItemId: string;
  name: string;
  quantity: number;
  price: number;
  participantName?: string | null;
};

export type Order = {
  id: string;
  kitchenId: string;
  customerId: string;
  customerName?: string;
  items: OrderItem[];
  subtotal: number;
  serviceFee: number;
  totalPrice: number;
  status: OrderStatus;
  fulfillmentType: FulfillmentType;
  deliveryAddress: string;
  createdAt: string;
  isGroupOrder?: boolean;
  groupOrderCode?: string | null;
};

export type ArchivedOrderStatus = 'DELIVERED' | 'CANCELED';

export type ArchivedOrder = {
  id: string;
  kitchenId: string;
  customerId: string;
  customerName?: string;
  items: OrderItem[];
  itemsSummary: string;
  subtotal: number;
  serviceFee: number;
  totalPrice: number;
  status: ArchivedOrderStatus;
  fulfillmentType: FulfillmentType;
  deliveryAddress: string;
  createdAt: string;
  updatedAt: string;
};

export function mapDashboardStatusToApi(status: OrderStatus): string {
  switch (status) {
    case 'New':
      return 'PENDING';
    case 'Preparing':
      return 'PREPARING';
    case 'Ready':
      return 'READY';
  }
}

export function getFulfillmentLabel(type: FulfillmentType): string {
  return type === 'pickup' ? 'Pickup' : 'Delivery';
}
