import { FavoriteMenuItemCard } from '@/components/favorite-menu-item-card';
import { KitchenCard } from '@/components/kitchen-card';
import { getKitchensByIds } from '@/constants/kitchen-catalog';
import {
  mergeKitchensWithImageProfiles,
  useKitchenImageProfiles,
} from '@/hooks/useKitchenImageProfiles';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function FavoritesScreen() {
  const router = useRouter();
  const favoriteKitchenIds = useFavoritesStore((state) => state.favoriteKitchenIds);
  const favoriteMenuItems = useFavoritesStore((state) => state.favoriteMenuItems);
  const { profiles } = useKitchenImageProfiles();

  const favoriteKitchens = useMemo(() => {
    const kitchens = getKitchensByIds(favoriteKitchenIds);
    return mergeKitchensWithImageProfiles(kitchens, profiles);
  }, [favoriteKitchenIds, profiles]);

  const hasKitchens = favoriteKitchens.length > 0;
  const hasMenuItems = favoriteMenuItems.length > 0;
  const isEmpty = !hasKitchens && !hasMenuItems;

  const subtitle = useMemo(() => {
    if (isEmpty) {
      return 'Save kitchens and dishes you love for quick access';
    }

    const parts: string[] = [];

    if (hasMenuItems) {
      parts.push(
        `${favoriteMenuItems.length} dish${favoriteMenuItems.length === 1 ? '' : 'es'}`,
      );
    }

    if (hasKitchens) {
      parts.push(
        `${favoriteKitchens.length} kitchen${favoriteKitchens.length === 1 ? '' : 's'}`,
      );
    }

    return parts.join(' · ');
  }, [favoriteKitchens.length, favoriteMenuItems.length, hasKitchens, hasMenuItems, isEmpty]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Text style={styles.title}>My Favorites</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {isEmpty ? (
          <View style={styles.emptyState}>
            <Ionicons name="heart-outline" size={48} color="#C4B8AE" />
            <Text style={styles.emptyTitle}>No favorites yet</Text>
            <Text style={styles.emptyText}>
              Tap the heart on any kitchen or menu item to save it here for quick access later.
            </Text>
            <TouchableOpacity
              style={styles.browseButton}
              activeOpacity={0.85}
              onPress={() => router.push('/(tabs)')}>
              <Text style={styles.browseButtonText}>Browse Kitchens</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.feed}>
            {hasMenuItems ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Saved Dishes</Text>
                <View style={styles.menuItemList}>
                  {favoriteMenuItems.map((item) => (
                    <FavoriteMenuItemCard
                      key={`${item.kitchenId}:${item.id}`}
                      item={item}
                    />
                  ))}
                </View>
              </View>
            ) : null}

            {hasKitchens ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Saved Kitchens</Text>
                <View style={styles.kitchenList}>
                  {favoriteKitchens.map((kitchen) => (
                    <KitchenCard key={kitchen.id} kitchen={kitchen} />
                  ))}
                </View>
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFF9F5',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1A1A1A',
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B6B6B',
    lineHeight: 22,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 40,
    flexGrow: 1,
  },
  feed: {
    gap: 28,
  },
  section: {
    gap: 14,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#E85D04',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  menuItemList: {
    gap: 12,
  },
  kitchenList: {
    gap: 20,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
    paddingHorizontal: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#F0E6DE',
    gap: 10,
    minHeight: 320,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
    marginTop: 8,
  },
  emptyText: {
    fontSize: 15,
    color: '#6B6B6B',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 8,
  },
  browseButton: {
    backgroundColor: '#E85D04',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 8,
    shadowColor: '#E85D04',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  browseButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
