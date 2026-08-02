import { OrderStatus } from '../common/enums/order-status.enum';
import { Order, OrderLineItem } from './entities/order.entity';

export type SharedOrderItem = {
  menuItemId: string;
  name: string;
  quantity: number;
  price: number;
  participantName?: string | null;
};

export type SharedOrder = {
  id: string;
  kitchenId: string;
  customerId: string;
  customerName?: string;
  items: SharedOrderItem[];
  subtotal: number;
  serviceFee: number;
  totalPrice: number;
  status: 'New' | 'Preparing' | 'Ready';
  fulfillmentType: 'delivery' | 'pickup';
  deliveryAddress: string;
  createdAt: string;
  isGroupOrder: boolean;
  groupOrderCode?: string | null;
};

export type ArchivedOrder = {
  id: string;
  kitchenId: string;
  customerId: string;
  customerName?: string;
  items: SharedOrderItem[];
  itemsSummary: string;
  subtotal: number;
  serviceFee: number;
  totalPrice: number;
  status: 'DELIVERED' | 'CANCELED';
  fulfillmentType: 'delivery' | 'pickup';
  deliveryAddress: string;
  createdAt: string;
  updatedAt: string;
  isGroupOrder: boolean;
};

export type GroupOrderParticipantBucket = {
  participantName: string;
  items: SharedOrderItem[];
  subtotal: number;
};

export type GroupOrderSession = {
  orderId: string;
  groupOrderCode: string;
  kitchenId: string;
  hostClerkId: string | null;
  isHost: boolean;
  isGroupOrder: true;
  status: string;
  items: SharedOrderItem[];
  participants: GroupOrderParticipantBucket[];
  subtotal: number;
  serviceFee: number;
  totalPrice: number;
  fulfillmentType: 'delivery' | 'pickup';
  deliveryAddress: string;
  createdAt: string;
};

const KITCHEN_VISIBLE_STATUSES = new Set<string>([
  OrderStatus.PENDING,
  OrderStatus.PREPARING,
  OrderStatus.READY,
]);

function resolveKitchenId(order: Order): string {
  return order.externalKitchenId ?? order.kitchenId ?? '';
}

function resolveCustomerId(order: Order): string {
  return order.clerkCustomerId ?? order.customerId ?? '';
}

function mapLineItem(item: OrderLineItem): SharedOrderItem {
  return {
    menuItemId: item.menuItemId,
    name: item.name,
    quantity: item.quantity,
    price: Number(item.price ?? 0),
    participantName: item.participantName ?? null,
  };
}

function resolveSubtotal(order: Order): number {
  const stored = Number(order.subtotal);
  if (Number.isFinite(stored) && stored > 0) {
    return stored;
  }

  return order.items.reduce(
    (sum, item) => sum + Number(item.price ?? 0) * item.quantity,
    0,
  );
}

function resolveServiceFee(order: Order, subtotal: number): number {
  const stored = Number(order.serviceFee);
  if (Number.isFinite(stored) && stored >= 0 && Number(order.subtotal) > 0) {
    return stored;
  }

  return Math.round(subtotal * 0.1 * 100) / 100;
}

export function mapOrderStatusToShared(
  status: OrderStatus,
): SharedOrder['status'] | null {
  switch (status) {
    case OrderStatus.PENDING:
      return 'New';
    case OrderStatus.PREPARING:
      return 'Preparing';
    case OrderStatus.READY:
      return 'Ready';
    default:
      return null;
  }
}

export function mapSharedStatusToOrderStatus(
  status: SharedOrder['status'],
): OrderStatus {
  switch (status) {
    case 'New':
      return OrderStatus.PENDING;
    case 'Preparing':
      return OrderStatus.PREPARING;
    case 'Ready':
      return OrderStatus.READY;
  }
}

export function toCreateOrderResponse(order: Order) {
  const subtotal = resolveSubtotal(order);
  const serviceFee = resolveServiceFee(order, subtotal);

  return {
    id: order.id,
    kitchenId: resolveKitchenId(order),
    customerId: resolveCustomerId(order),
    customerName: order.customerName ?? undefined,
    items: order.items.map(mapLineItem),
    subtotal,
    serviceFee,
    totalPrice: Number(order.totalAmount),
    status: mapOrderStatusToShared(order.status) ?? 'New',
    fulfillmentType: order.fulfillmentType,
    deliveryAddress: order.deliveryAddress,
    createdAt: order.createdAt.toISOString(),
    isGroupOrder: Boolean(order.isGroupOrder),
    groupOrderCode: order.groupOrderCode,
  };
}

export function toSharedOrder(order: Order): SharedOrder | null {
  if (!KITCHEN_VISIBLE_STATUSES.has(order.status)) {
    return null;
  }

  const status = mapOrderStatusToShared(order.status);

  if (!status) {
    return null;
  }

  const subtotal = resolveSubtotal(order);
  const serviceFee = resolveServiceFee(order, subtotal);

  return {
    id: order.id,
    kitchenId: resolveKitchenId(order),
    customerId: resolveCustomerId(order),
    customerName: order.customerName ?? undefined,
    items: order.items.map(mapLineItem),
    subtotal,
    serviceFee,
    totalPrice: Number(order.totalAmount),
    status,
    fulfillmentType: order.fulfillmentType,
    deliveryAddress: order.deliveryAddress,
    createdAt: order.createdAt.toISOString(),
    isGroupOrder: Boolean(order.isGroupOrder),
    groupOrderCode: order.groupOrderCode,
  };
}

export function toArchivedOrder(order: Order): ArchivedOrder {
  const subtotal = resolveSubtotal(order);
  const serviceFee = resolveServiceFee(order, subtotal);
  const items = order.items.map(mapLineItem);

  const archiveStatus: ArchivedOrder['status'] =
    order.status === OrderStatus.CANCELED ? 'CANCELED' : 'DELIVERED';

  return {
    id: order.id,
    kitchenId: resolveKitchenId(order),
    customerId: resolveCustomerId(order),
    customerName: order.customerName ?? undefined,
    items,
    itemsSummary: items
      .map((item) => `${item.quantity}× ${item.name}`)
      .join(', '),
    subtotal,
    serviceFee,
    totalPrice: Number(order.totalAmount),
    status: archiveStatus,
    fulfillmentType: order.fulfillmentType,
    deliveryAddress: order.deliveryAddress,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    isGroupOrder: Boolean(order.isGroupOrder),
  };
}

export function groupItemsByParticipant(
  items: SharedOrderItem[],
): GroupOrderParticipantBucket[] {
  const map = new Map<string, SharedOrderItem[]>();

  for (const item of items) {
    const key = item.participantName?.trim() || 'Guest';
    const existing = map.get(key);
    if (existing) {
      existing.push(item);
    } else {
      map.set(key, [item]);
    }
  }

  return Array.from(map.entries()).map(([participantName, participantItems]) => ({
    participantName,
    items: participantItems,
    subtotal:
      Math.round(
        participantItems.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0,
        ) * 100,
      ) / 100,
  }));
}

export function toGroupOrderSession(
  order: Order,
  clerkUserId?: string,
): GroupOrderSession {
  const items = order.items.map(mapLineItem);
  const subtotal = resolveSubtotal(order);
  const serviceFee = resolveServiceFee(order, subtotal);

  return {
    orderId: order.id,
    groupOrderCode: order.groupOrderCode ?? '',
    kitchenId: resolveKitchenId(order),
    hostClerkId: order.clerkCustomerId,
    isHost: Boolean(clerkUserId && order.clerkCustomerId === clerkUserId),
    isGroupOrder: true,
    status: order.status,
    items,
    participants: groupItemsByParticipant(items),
    subtotal,
    serviceFee,
    totalPrice: Number(order.totalAmount),
    fulfillmentType: order.fulfillmentType,
    deliveryAddress: order.deliveryAddress,
    createdAt: order.createdAt.toISOString(),
  };
}

export function getOrderKitchenId(order: Order): string {
  return resolveKitchenId(order);
}
