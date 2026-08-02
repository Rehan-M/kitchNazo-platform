import { Kitchen } from '../../kitchens/entities/kitchen.entity';

export type SharedKitchenImages = {
  kitchenId: string;
  kitchenImages: string[];
  mainImageUrl: string | null;
  updatedAt: string;
};

export function toSharedKitchenImages(kitchen: Kitchen): SharedKitchenImages {
  return {
    kitchenId: kitchen.externalKitchenId ?? kitchen.id,
    kitchenImages: kitchen.kitchenImages ?? [],
    mainImageUrl: kitchen.mainImageUrl,
    updatedAt: kitchen.updatedAt.toISOString(),
  };
}
