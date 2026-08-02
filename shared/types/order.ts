/** Shared order contract between mobile app, kitchen dashboard, and NestJS API. */

export type OrderStatus = 'New' | 'Preparing' | 'Ready';

export type OrderItem = {
  menuItemId: string;
  name: string;
  quantity: number;
  price: number;
};

export type Order = {
  id: string;
  kitchenId: string;
  customerId: string;
  customerName?: string;
  items: OrderItem[];
  totalPrice: number;
  status: OrderStatus;
  createdAt: string;
};

export type CreateOrderPayload = {
  kitchenId: string;
  items: OrderItem[];
  totalPrice: number;
  deliveryAddress: string;
  customerName?: string;
};

export type CreateOrderResponse = {
  order: Order;
  clientSecret: string;
};

export type UpdateOrderStatusPayload = {
  status: OrderStatus;
};

/** Maps API / DB statuses to dashboard display statuses. */
export function mapApiStatusToDashboard(status: string): OrderStatus | null {
  switch (status) {
    case 'PENDING':
    case 'New':
      return 'New';
    case 'PREPARING':
    case 'Preparing':
      return 'Preparing';
    case 'READY':
    case 'Ready':
    case 'Ready for Pickup':
      return 'Ready';
    default:
      return null;
  }
}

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

export function mapEntityToSharedOrder(entity: {
  id: string;
  kitchenId: string;
  customerId: string;
  customerName?: string | null;
  items: Array<{
    menuItemId: string;
    name: string;
    quantity: number;
    price?: number;
  }>;
  totalAmount: number | string;
  status: string;
  createdAt: Date | string;
}): Order | null {
  const status = mapApiStatusToDashboard(entity.status);

  if (!status) {
    return null;
  }

  return {
    id: entity.id,
    kitchenId: entity.kitchenId,
    customerId: entity.customerId,
    customerName: entity.customerName ?? undefined,
    items: entity.items.map((item) => ({
      menuItemId: item.menuItemId,
      name: item.name,
      quantity: item.quantity,
      price: Number(item.price ?? 0),
    })),
    totalPrice: Number(entity.totalAmount),
    status,
    createdAt:
      entity.createdAt instanceof Date
        ? entity.createdAt.toISOString()
        : entity.createdAt,
  };
}
