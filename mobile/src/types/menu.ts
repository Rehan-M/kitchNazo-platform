/** Shared menu contract — keep in sync with web/src/types/menu.ts */

export type MenuItem = {
  id: string;
  kitchenId: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string | null;
  isActive: boolean;
};

export type Promotion = {
  id: string;
  kitchenId: string;
  title: string;
  description: string;
  bannerUrl: string | null;
  isActive: boolean;
};
