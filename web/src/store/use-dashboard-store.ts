'use client';



import { create } from 'zustand';

import type { OrderStatus } from '@/types/order';

import type { KitchenOrderCard } from '@/lib/orders-api';



export type { OrderStatus };



export type KitchenOrder = KitchenOrderCard;



export type MenuItem = {

  id: string;

  name: string;

  price: number;

  category: string;

  inStock: boolean;

  kitchenId: string;

};



const MOCK_MENU: MenuItem[] = [

  {

    id: 'm1',

    name: 'Signature Chocolate Box',

    price: 24.99,

    category: 'Gift Boxes',

    inStock: true,

    kitchenId: '1',

  },

  {

    id: 'm2',

    name: 'Caramel Truffles',

    price: 12.99,

    category: 'Truffles',

    inStock: true,

    kitchenId: '1',

  },

  {

    id: 'm3',

    name: 'Dark Chocolate Bar',

    price: 8.99,

    category: 'Bars',

    inStock: false,

    kitchenId: '1',

  },

  {

    id: 'm4',

    name: 'Hazelnut Praline Box',

    price: 18.99,

    category: 'Gift Boxes',

    inStock: true,

    kitchenId: '1',

  },

];



interface DashboardState {

  orders: KitchenOrder[];

  menuItems: MenuItem[];

  ordersLoading: boolean;

  ordersError: string | null;

  setOrders: (orders: KitchenOrder[]) => void;

  setOrdersLoading: (loading: boolean) => void;

  setOrdersError: (error: string | null) => void;

  updateOrderStatusLocal: (orderId: string, status: OrderStatus) => void;

  toggleMenuStock: (itemId: string) => void;

  deleteMenuItem: (itemId: string) => void;

}



export const useDashboardStore = create<DashboardState>((set) => ({

  orders: [],

  menuItems: MOCK_MENU,

  ordersLoading: false,

  ordersError: null,



  setOrders: (orders) => {

    set({ orders });

  },



  setOrdersLoading: (ordersLoading) => {

    set({ ordersLoading });

  },



  setOrdersError: (ordersError) => {

    set({ ordersError });

  },



  updateOrderStatusLocal: (orderId, status) => {

    set((state) => ({

      orders: state.orders.map((order) =>

        order.id === orderId ? { ...order, status } : order,

      ),

    }));

  },



  toggleMenuStock: (itemId) => {

    set((state) => ({

      menuItems: state.menuItems.map((item) =>

        item.id === itemId ? { ...item, inStock: !item.inStock } : item,

      ),

    }));

  },



  deleteMenuItem: (itemId) => {

    set((state) => ({

      menuItems: state.menuItems.filter((item) => item.id !== itemId),

    }));

  },

}));



export const ORDER_STATUSES: OrderStatus[] = ['New', 'Preparing', 'Ready'];

