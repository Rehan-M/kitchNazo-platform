import type { Kitchen } from '@/constants/kitchen-catalog';
import { RESTAURANT_PLACEHOLDER_IMAGE } from '@/constants/images';
import { resolveKitchenImageUrl } from '@/lib/resolve-image-url';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type MapKitchenCardProps = {
  kitchen: Kitchen;
  selected?: boolean;
  onPress: () => void;
};

export function MapKitchenCard({ kitchen, selected = false, onPress }: MapKitchenCardProps) {
  const heroImage =
    resolveKitchenImageUrl(kitchen.mainImageUrl) ?? RESTAURANT_PLACEHOLDER_IMAGE;

  return (
    <Pressable
      style={[styles.card, selected && styles.cardSelected]}
      onPress={onPress}>
      <Image source={{ uri: heroImage }} style={styles.image} contentFit="cover" />
      <View style={styles.body}>
        <View style={styles.nameRow}>
          <View
            style={[
              styles.statusDot,
              kitchen.isOpen ? styles.statusDotOpen : styles.statusDotClosed,
            ]}
          />
          <Text style={styles.name} numberOfLines={1}>
            {kitchen.name}
          </Text>
        </View>
        <Text style={styles.meta} numberOfLines={1}>
          {kitchen.isOpen ? 'Open now' : 'Closed'} · {kitchen.rating}
        </Text>
        <Text style={styles.tags} numberOfLines={1}>
          {kitchen.tags}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 240,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F0E6DE',
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  cardSelected: {
    borderColor: '#E85D04',
    borderWidth: 2,
  },
  image: {
    width: '100%',
    height: 100,
    backgroundColor: '#F0E6DE',
  },
  body: {
    padding: 12,
    gap: 4,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusDotOpen: {
    backgroundColor: '#2E9E44',
  },
  statusDotClosed: {
    backgroundColor: '#D62828',
  },
  name: {
    flex: 1,
    fontSize: 15,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  meta: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B6B6B',
  },
  tags: {
    fontSize: 12,
    color: '#8A8A8A',
  },
});
