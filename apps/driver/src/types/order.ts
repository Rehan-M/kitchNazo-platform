export type DeliveryOrderStatus =
  | 'READY'
  | 'OUT_FOR_DELIVERY'
  | 'PICKED_UP'
  | 'DELIVERED'
  | 'DECLINED';

export type DeliveryJob = {
  id: string;
  status: DeliveryOrderStatus;
  kitchen: {
    id: string;
    name: string;
    address: string;
    latitude: number;
    longitude: number;
  };
  customer: {
    name: string;
    address: string;
    latitude: number;
    longitude: number;
    phone?: string;
  };
  itemsSummary: string;
  payoutEstimate: number;
  /** Customer order total (not the same as driver payout). */
  orderTotal?: number;
  createdAt: string;
};

export type OrderReadyEvent = {
  type: 'order.ready_for_pickup';
  order: DeliveryJob;
};
