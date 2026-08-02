import { create } from 'zustand';

export type OrderStatus = 'Preparing' | 'Out for Delivery' | 'Delivered';

export type OrderItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
};

export type Order = {
  id: string;
  kitchenName: string;
  status: OrderStatus;
  total: number;
  items: OrderItem[];
  timestamp: Date;
};

export type NewOrder = {
  kitchenName: string;
  status: OrderStatus;
  total: number;
  items: OrderItem[];
};

interface OrderState {
  orders: Order[];
  addOrder: (order: NewOrder) => string;
  getOrderById: (id: string) => Order | undefined;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  orders: [],

  addOrder: (order) => {
    const id = `ord-${Date.now()}`;
    const savedOrder: Order = {
      id,
      kitchenName: order.kitchenName,
      status: order.status,
      total: order.total,
      items: order.items,
      timestamp: new Date(),
    };

    set((state) => ({
      orders: [savedOrder, ...state.orders],
    }));

    return id;
  },

  getOrderById: (id) => get().orders.find((entry) => entry.id === id),
}));
