import { MenuItem } from '../../menu-items/entities/menu-item.entity';
import { Promotion } from '../../promotions/entities/promotion.entity';

export type SharedMenuItem = {
  id: string;
  kitchenId: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type SharedPromotion = {
  id: string;
  kitchenId: string;
  title: string;
  description: string;
  bannerUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export function toSharedMenuItem(item: MenuItem): SharedMenuItem {
  return {
    id: item.id,
    kitchenId: item.externalKitchenId ?? item.kitchenId ?? '',
    name: item.name,
    description: item.description ?? '',
    price: Number(item.price),
    category: item.category,
    imageUrl: item.imageUrl,
    isActive: item.isAvailable,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  };
}

export function toSharedPromotion(promo: Promotion): SharedPromotion {
  return {
    id: promo.id,
    kitchenId: promo.externalKitchenId,
    title: promo.title,
    description: promo.description,
    bannerUrl: promo.bannerUrl,
    isActive: promo.isActive,
    createdAt: promo.createdAt.toISOString(),
    updatedAt: promo.updatedAt.toISOString(),
  };
}
