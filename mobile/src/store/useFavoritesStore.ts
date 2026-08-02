import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type FavoriteMenuItem = {
  id: string;
  kitchenId: string;
  kitchenName: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string | null;
};

interface FavoritesState {
  favoriteKitchenIds: string[];
  favoriteMenuItems: FavoriteMenuItem[];
  toggleFavorite: (kitchenId: string) => void;
  isFavorite: (kitchenId: string) => boolean;
  toggleMenuItemFavorite: (item: FavoriteMenuItem) => void;
  isMenuItemFavorite: (kitchenId: string, menuItemId: string) => boolean;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favoriteKitchenIds: [],
      favoriteMenuItems: [],

      toggleFavorite: (kitchenId) => {
        set((state) => {
          const exists = state.favoriteKitchenIds.includes(kitchenId);

          return {
            favoriteKitchenIds: exists
              ? state.favoriteKitchenIds.filter((id) => id !== kitchenId)
              : [...state.favoriteKitchenIds, kitchenId],
          };
        });
      },

      isFavorite: (kitchenId) => get().favoriteKitchenIds.includes(kitchenId),

      toggleMenuItemFavorite: (item) => {
        set((state) => {
          const exists = state.favoriteMenuItems.some(
            (favorite) => favorite.kitchenId === item.kitchenId && favorite.id === item.id,
          );

          return {
            favoriteMenuItems: exists
              ? state.favoriteMenuItems.filter(
                  (favorite) =>
                    !(favorite.kitchenId === item.kitchenId && favorite.id === item.id),
                )
              : [...state.favoriteMenuItems, item],
          };
        });
      },

      isMenuItemFavorite: (kitchenId, menuItemId) =>
        get().favoriteMenuItems.some(
          (favorite) => favorite.kitchenId === kitchenId && favorite.id === menuItemId,
        ),
    }),
    {
      name: 'kitchenazo-favorites',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: (persistedState) => {
        const state = persistedState as Partial<FavoritesState>;
        return {
          favoriteKitchenIds: state.favoriteKitchenIds ?? [],
          favoriteMenuItems: state.favoriteMenuItems ?? [],
        };
      },
    },
  ),
);
