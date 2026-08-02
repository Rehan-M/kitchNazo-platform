import { create } from 'zustand';

export type CartItem = {
  id: string;
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  kitchenId: string;
  kitchenName: string;
  imageUrl: string | null;
};

export type FulfillmentType = 'delivery' | 'pickup';

export type CartTotals = {
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  total: number;
  itemCount: number;
};

type AddCartItemInput = {
  id: string;
  name: string;
  price: number;
  imageUrl?: string | null;
};

type KitchenRef = {
  id: string;
  name: string;
};

const DELIVERY_FEE = 3.99;
/** Display-only estimate — backend recomputes the authoritative 10% fee. */
const PLATFORM_SERVICE_FEE_RATE = 0.1;

function roundCurrency(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function getCartLineId(kitchenId: string, menuItemId: string) {
  return `${kitchenId}:${menuItemId}`;
}

function calculateTotals(
  items: CartItem[],
  fulfillmentType: FulfillmentType = 'delivery',
): CartTotals {
  const rawSubtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const subtotal = roundCurrency(rawSubtotal);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const deliveryFee =
    items.length > 0 && fulfillmentType === 'delivery' ? DELIVERY_FEE : 0;
  const serviceFee =
    items.length > 0 ? roundCurrency(subtotal * PLATFORM_SERVICE_FEE_RATE) : 0;

  return {
    subtotal,
    deliveryFee,
    serviceFee,
    total: roundCurrency(subtotal + deliveryFee + serviceFee),
    itemCount,
  };
}

interface CartState {
  items: CartItem[];
  addItem: (item: AddCartItemInput, kitchen: KitchenRef) => void;
  decrementItem: (lineId: string) => void;
  removeItem: (lineId: string) => void;
  clearCart: () => void;
  getTotals: (fulfillmentType?: FulfillmentType) => CartTotals;
  getItemCount: () => number;
  getQuantity: (kitchenId: string, menuItemId: string) => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],

  addItem: (item, kitchen) => {
    const lineId = getCartLineId(kitchen.id, item.id);

    set((state) => {
      const existingItem = state.items.find((cartItem) => cartItem.id === lineId);

      const nextItems = existingItem
        ? state.items.map((cartItem) =>
            cartItem.id === lineId
              ? { ...cartItem, quantity: cartItem.quantity + 1 }
              : cartItem,
          )
        : [
            ...state.items,
            {
              id: lineId,
              menuItemId: item.id,
              name: item.name,
              price: item.price,
              quantity: 1,
              kitchenId: kitchen.id,
              kitchenName: kitchen.name,
              imageUrl: item.imageUrl ?? null,
            },
          ];

      return { items: nextItems };
    });
  },

  decrementItem: (lineId) => {
    set((state) => {
      const existingItem = state.items.find((item) => item.id === lineId);

      if (!existingItem) {
        return state;
      }

      const nextItems =
        existingItem.quantity > 1
          ? state.items.map((item) =>
              item.id === lineId
                ? { ...item, quantity: item.quantity - 1 }
                : item,
            )
          : state.items.filter((item) => item.id !== lineId);

      return { items: nextItems };
    });
  },

  removeItem: (lineId) => {
    set((state) => ({
      items: state.items.filter((item) => item.id !== lineId),
    }));
  },

  clearCart: () => {
    set({ items: [] });
  },

  getTotals: (fulfillmentType = 'delivery') =>
    calculateTotals(get().items, fulfillmentType),

  getItemCount: () => calculateTotals(get().items).itemCount,

  getQuantity: (kitchenId, menuItemId) => {
    const lineId = getCartLineId(kitchenId, menuItemId);
    return get().items.find((item) => item.id === lineId)?.quantity ?? 0;
  },
}));

export function groupCartItemsByKitchen(items: CartItem[]) {
  const groups = new Map<
    string,
    { kitchenId: string; kitchenName: string; items: CartItem[] }
  >();

  for (const item of items) {
    const existing = groups.get(item.kitchenId);

    if (existing) {
      existing.items.push(item);
      continue;
    }

    groups.set(item.kitchenId, {
      kitchenId: item.kitchenId,
      kitchenName: item.kitchenName,
      items: [item],
    });
  }

  return Array.from(groups.values());
}
