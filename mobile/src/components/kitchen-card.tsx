import type { Kitchen } from '@/constants/kitchen-catalog';
import { RESTAURANT_PLACEHOLDER_IMAGE } from '@/constants/images';
import { resolveKitchenImageUrl } from '@/lib/resolve-image-url';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type KitchenCardProps = {
  kitchen: Kitchen;
};

export function KitchenCard({ kitchen }: KitchenCardProps) {
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);
  const favorite = useFavoritesStore((state) => state.isFavorite(kitchen.id));
  const heroImage =
    resolveKitchenImageUrl(kitchen.mainImageUrl) ?? RESTAURANT_PLACEHOLDER_IMAGE;
  const hasCustomImage = Boolean(resolveKitchenImageUrl(kitchen.mainImageUrl));

  return (
    <View style={styles.wrapper}>
      <Link
        href={{ pathname: '/kitchen/[id]', params: { id: kitchen.id } }}
        asChild>
        <Pressable style={styles.card}>
          <View style={styles.imageContainer}>
            <Image
              key={heroImage}
              source={{ uri: heroImage }}
              style={styles.heroImage}
              contentFit="cover"
              transition={200}
              cachePolicy="memory-disk"
            />
            {!hasCustomImage ? (
              <View style={styles.placeholderBadge}>
                <Ionicons name="restaurant-outline" size={12} color="#8A8A8A" />
              </View>
            ) : null}
          </View>

          <View style={styles.cardBody}>
            <View style={styles.cardTopRow}>
              <View style={styles.nameRow}>
                <View
                  style={[
                    styles.statusDot,
                    kitchen.isOpen ? styles.statusDotOpen : styles.statusDotClosed,
                  ]}
                />
                <Text style={styles.kitchenName}>{kitchen.name}</Text>
              </View>
              <Text style={styles.rating}>{kitchen.rating}</Text>
            </View>

            <Text style={styles.tags}>{kitchen.tags}</Text>

            <View style={styles.deliveryPill}>
              <Text style={styles.deliveryText}>{kitchen.delivery}</Text>
            </View>
          </View>
        </Pressable>
      </Link>

      <TouchableOpacity
        style={styles.favoriteButton}
        activeOpacity={0.85}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        accessibilityRole="button"
        accessibilityLabel={favorite ? 'Remove from favorites' : 'Add to favorites'}
        onPress={() => toggleFavorite(kitchen.id)}>
        <Ionicons
          name={favorite ? 'heart' : 'heart-outline'}
          size={22}
          color={favorite ? '#E85D04' : '#8A8A8A'}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#F0E6DE',
  },
  imageContainer: {
    height: 180,
    backgroundColor: '#F5EDE6',
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  placeholderBadge: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 8,
    padding: 4,
  },
  cardBody: {
    padding: 18,
    gap: 8,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  nameRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  statusDotOpen: {
    backgroundColor: '#2E9E44',
    shadowColor: '#2E9E44',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6,
    elevation: 4,
  },
  statusDotClosed: {
    backgroundColor: '#D62828',
    shadowColor: '#D62828',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6,
    elevation: 4,
  },
  kitchenName: {
    flex: 1,
    fontSize: 22,
    fontWeight: '700',
    color: '#1A1A1A',
    letterSpacing: -0.3,
  },
  rating: {
    fontSize: 15,
    fontWeight: '700',
    color: '#E85D04',
  },
  tags: {
    fontSize: 14,
    color: '#6B6B6B',
    lineHeight: 20,
  },
  deliveryPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFF1E8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 4,
  },
  deliveryText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#C24E00',
  },
  favoriteButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 10,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F0E6DE',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
});
