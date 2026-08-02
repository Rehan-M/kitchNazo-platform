import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type WebCartItem = {
  id: string;
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  kitchenId: string;
  kitchenName: string;
};

type CartStore = {
  items: WebCartItem[];
  itemCount: () => number;
};

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      itemCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
    }),
    { name: 'kitchenazo-web-cart' },
  ),
);
