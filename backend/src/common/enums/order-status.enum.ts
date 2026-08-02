export enum OrderStatus {
  /** Open shared cart — not yet paid; hidden from kitchen queue. */
  GROUP_OPEN = 'GROUP_OPEN',
  PENDING_PAYMENT = 'PENDING_PAYMENT',
  PENDING = 'PENDING',
  PREPARING = 'PREPARING',
  READY = 'READY',
  OUT_FOR_DELIVERY = 'OUT_FOR_DELIVERY',
  PICKED_UP = 'PICKED_UP',
  DELIVERED = 'DELIVERED',
  CANCELED = 'CANCELED',
}
