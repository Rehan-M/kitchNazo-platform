/** Shared menu contract between kitchen dashboard and customer mobile app. */

export type MenuItem = {
  id: string;
  kitchenId: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type Promotion = {
  id: string;
  kitchenId: string;
  title: string;
  description: string;
  bannerUrl: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type MenuItemInput = {
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string | null;
  isActive: boolean;
};

export type PromotionInput = {
  title: string;
  description: string;
  bannerUrl: string | null;
  isActive: boolean;
};

export const MENU_CATEGORIES = [
  'Appetizers',
  'Mains',
  'Desserts',
  'Drinks',
  'Gift Boxes',
  'Truffles',
  'Bars',
  'Specials',
] as const;
