import { MenuItemImage } from '@/components/menu-item-image';
import { useCartStore } from '@/store/useCartStore';
import type { FavoriteMenuItem } from '@/store/useFavoritesStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type FavoriteMenuItemCardProps = {
  item: FavoriteMenuItem;
};

export function FavoriteMenuItemCard({ item }: FavoriteMenuItemCardProps) {
  const toggleMenuItemFavorite = useFavoritesStore((state) => state.toggleMenuItemFavorite);
  const addItem = useCartStore((state) => state.addItem);

  const handleAddToCart = () => {
    addItem(
      {
        id: item.id,
        name: item.name,
        price: item.price,
        imageUrl: item.imageUrl,
      },
      { id: item.kitchenId, name: item.kitchenName },
    );
  };

  return (
    <View style={styles.wrapper}>
      <Link
        href={{ pathname: '/kitchen/[id]', params: { id: item.kitchenId } }}
        asChild>
        <Pressable style={styles.card}>
          <MenuItemImage imageUrl={item.imageUrl} size={72} borderRadius={14} />

          <View style={styles.body}>
            <Text style={styles.name} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.kitchenName} numberOfLines={1}>
              {item.kitchenName}
            </Text>
            <Text style={styles.category}>{item.category}</Text>
            <Text style={styles.price}>${item.price.toFixed(2)}</Text>
          </View>
        </Pressable>
      </Link>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.favoriteButton}
          activeOpacity={0.85}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Remove from favorites"
          onPress={() => toggleMenuItemFavorite(item)}>
          <Ionicons name="heart" size={20} color="#E85D04" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.addButton}
          activeOpacity={0.85}
          onPress={handleAddToCart}>
          <Ionicons name="add" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  card: {
    flex: 1,
    flexDirection: 'row',
    gap: 14,
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F0E6DE',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  body: {
    flex: 1,
    justifyContent: 'center',
    gap: 2,
    paddingRight: 56,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  kitchenName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#E85D04',
  },
  category: {
    fontSize: 12,
    color: '#8A8A8A',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginTop: 2,
  },
  price: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2E9E44',
    marginTop: 4,
  },
  actions: {
    position: 'absolute',
    right: 12,
    top: 12,
    alignItems: 'center',
    gap: 8,
  },
  favoriteButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFF9F5',
    borderWidth: 1,
    borderColor: '#F0E6DE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E85D04',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#E85D04',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
});
