import { resolveKitchenImageUrl } from '@/lib/resolve-image-url';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

const PLACEHOLDER =
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=80';

type MenuItemImageProps = {
  imageUrl?: string | null;
  size?: number;
  borderRadius?: number;
};

export function MenuItemImage({
  imageUrl,
  size = 72,
  borderRadius = 12,
}: MenuItemImageProps) {
  const resolvedUrl = resolveKitchenImageUrl(imageUrl);
  const source = resolvedUrl?.trim() ? resolvedUrl : PLACEHOLDER;

  return (
    <View
      style={[
        styles.container,
        { width: size, height: size, borderRadius },
      ]}>
      <Image
        source={{ uri: source }}
        style={[styles.image, { borderRadius }]}
        contentFit="cover"
        transition={200}
        cachePolicy="memory-disk"
      />
      {!resolvedUrl ? (
        <View style={[styles.placeholderBadge, { borderRadius: borderRadius / 2 }]}>
          <Ionicons name="restaurant-outline" size={12} color="#8A8A8A" />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    backgroundColor: '#F5EDE6',
    borderWidth: 1,
    borderColor: '#F0E6DE',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholderBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    backgroundColor: 'rgba(255,255,255,0.92)',
    padding: 3,
  },
});
