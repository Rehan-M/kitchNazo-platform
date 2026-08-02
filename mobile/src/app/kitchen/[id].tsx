import { CartButton } from '@/components/cart-button';
import { MenuItemImage } from '@/components/menu-item-image';
import { getKitchenPickupInfo } from '@/constants/kitchens';
import {
  addGroupOrderItem,
  formatApiError,
  startGroupOrder,
} from '@/lib/group-order-api';
import { fetchMenuItems, fetchPromotions } from '@/lib/menu-api';
import { resolveKitchenImageUrl } from '@/lib/resolve-image-url';
import { getCartLineId, useCartStore } from '@/store/useCartStore';
import { useGroupOrderStore } from '@/store/useGroupOrderStore';
import type { FavoriteMenuItem } from '@/store/useFavoritesStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import type { MenuItem, Promotion } from '@/types/menu';
import { useAuth, useUser } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const FALLBACK_MENU: MenuItem[] = [
  {
    id: 'm1',
    kitchenId: '1',
    name: 'Signature Chocolate Box',
    description: 'Assorted handcrafted artisanal chocolates.',
    price: 24.99,
    category: 'Gift Boxes',
    imageUrl: null,
    isActive: true,
  },
  {
    id: 'm2',
    kitchenId: '1',
    name: 'Caramel Truffles',
    description: 'Sea salt caramel covered in dark chocolate. 6 pieces.',
    price: 12.99,
    category: 'Truffles',
    imageUrl: null,
    isActive: true,
  },
  {
    id: 'm3',
    kitchenId: '1',
    name: 'Dark Chocolate Bar',
    description: '70% cocoa with roasted almonds.',
    price: 8.99,
    category: 'Bars',
    imageUrl: null,
    isActive: true,
  },
];

function groupByCategory(items: MenuItem[]) {
  const groups = new Map<string, MenuItem[]>();

  for (const item of items) {
    const existing = groups.get(item.category);
    if (existing) {
      existing.push(item);
    } else {
      groups.set(item.category, [item]);
    }
  }

  return Array.from(groups.entries());
}

export default function KitchenMenuScreen() {
  const { id } = useLocalSearchParams<{
    id?: string;
    groupCode?: string;
  }>();
  const router = useRouter();
  const { isSignedIn, getToken } = useAuth();
  const { user } = useUser();
  const items = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);
  const decrementItem = useCartStore((state) => state.decrementItem);
  const toggleMenuItemFavorite = useFavoritesStore((state) => state.toggleMenuItemFavorite);
  const isMenuItemFavorite = useFavoritesStore((state) => state.isMenuItemFavorite);
  const groupSession = useGroupOrderStore((state) => state.session);
  const setGroupSession = useGroupOrderStore((state) => state.setSession);
  const participantName = useGroupOrderStore((state) => state.participantName);
  const setParticipantName = useGroupOrderStore((state) => state.setParticipantName);

  const kitchenId = Array.isArray(id) ? id[0] : id ?? 'default';
  const kitchenInfo = getKitchenPickupInfo(kitchenId);
  const kitchenName = kitchenInfo.name;

  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [usingFallback, setUsingFallback] = useState(false);
  const [startingGroup, setStartingGroup] = useState(false);
  const [addingGroupItemId, setAddingGroupItemId] = useState<string | null>(null);
  const [nameDraft, setNameDraft] = useState(participantName);

  const isGroupMode = Boolean(
    groupSession?.kitchenId === kitchenId &&
      groupSession?.status === 'GROUP_OPEN' &&
      groupSession.groupOrderCode,
  );

  const loadCatalog = useCallback(async (options?: { silent?: boolean }) => {
    if (kitchenId === 'default') {
      setMenuItems(FALLBACK_MENU);
      setPromotions([]);
      setUsingFallback(true);
      return;
    }

    try {
      const [menu, promos] = await Promise.all([
        fetchMenuItems(kitchenId),
        fetchPromotions(kitchenId),
      ]);

      if (menu.length === 0) {
        setMenuItems(FALLBACK_MENU);
        setUsingFallback(true);
      } else {
        setMenuItems(menu);
        setUsingFallback(false);
      }

      setPromotions(promos);
    } catch {
      if (!options?.silent) {
        setMenuItems(FALLBACK_MENU);
        setPromotions([]);
        setUsingFallback(true);
      }
    }
  }, [kitchenId]);

  useEffect(() => {
    let mounted = true;

    const run = async () => {
      setLoading(true);
      await loadCatalog();
      if (mounted) setLoading(false);
    };

    void run();

    return () => {
      mounted = false;
    };
  }, [loadCatalog]);

  useFocusEffect(
    useCallback(() => {
      void loadCatalog({ silent: true });

      const interval = setInterval(() => {
        void loadCatalog({ silent: true });
      }, 5000);

      return () => clearInterval(interval);
    }, [loadCatalog]),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadCatalog();
    setRefreshing(false);
  }, [loadCatalog]);

  const groupedMenu = useMemo(() => groupByCategory(menuItems), [menuItems]);
  const activePromotion = promotions.find((promo) => promo.isActive) ?? null;
  const promoBannerUrl = resolveKitchenImageUrl(activePromotion?.bannerUrl);
  const itemCount = items.reduce((count, item) => count + item.quantity, 0);
  const groupItemCount = groupSession?.items.reduce((n, i) => n + i.quantity, 0) ?? 0;

  const getQuantity = (menuItemId: string) => {
    if (isGroupMode && groupSession) {
      const name = participantName.trim();
      return groupSession.items
        .filter(
          (item) =>
            item.menuItemId === menuItemId &&
            (item.participantName?.trim() || '') === name,
        )
        .reduce((sum, item) => sum + item.quantity, 0);
    }

    const lineId = getCartLineId(kitchenId, menuItemId);
    return items.find((item) => item.id === lineId)?.quantity ?? 0;
  };

  const ensureParticipantName = (): string | null => {
    const trimmed = (nameDraft || participantName).trim();
    if (trimmed) {
      setParticipantName(trimmed);
      return trimmed;
    }
    Alert.alert(
      'Your name',
      'Enter your name so the kitchen can package your items separately.',
    );
    return null;
  };

  const handleStartGroupOrder = async () => {
    if (!isSignedIn) {
      router.push('/(auth)/sign-in');
      return;
    }
    if (startingGroup) return;

    setStartingGroup(true);
    try {
      const defaultName =
        user?.firstName?.trim() ||
        user?.fullName?.trim() ||
        'Host';
      setParticipantName(defaultName);
      setNameDraft(defaultName);

      const session = await startGroupOrder(getToken, kitchenId);
      setGroupSession(session);

      await Share.share({
        message: `Join my KitcheNazo group order at ${kitchenName}! Use code: ${session.groupOrderCode}`,
      });
    } catch (error) {
      Alert.alert('Could not start group order', formatApiError(error));
    } finally {
      setStartingGroup(false);
    }
  };

  const handleShareCode = async () => {
    if (!groupSession?.groupOrderCode) return;
    await Share.share({
      message: `Join my KitcheNazo group order at ${kitchenName}! Use code: ${groupSession.groupOrderCode}`,
    });
  };

  const handleAddItem = async (item: MenuItem) => {
    if (isGroupMode && groupSession) {
      if (!isSignedIn) {
        router.push('/(auth)/sign-in');
        return;
      }

      const name = ensureParticipantName();
      if (!name) return;

      setAddingGroupItemId(item.id);
      try {
        const session = await addGroupOrderItem(getToken, groupSession.groupOrderCode, {
          menuItemId: item.id,
          name: item.name,
          quantity: 1,
          price: item.price,
          participantName: name,
        });
        setGroupSession(session);
      } catch (error) {
        Alert.alert('Could not add item', formatApiError(error));
      } finally {
        setAddingGroupItemId(null);
      }
      return;
    }

    addItem(
      {
        id: item.id,
        name: item.name,
        price: item.price,
        imageUrl: item.imageUrl,
      },
      { id: kitchenId, name: kitchenName },
    );
  };

  const handleToggleMenuItemFavorite = (item: MenuItem) => {
    const favoriteItem: FavoriteMenuItem = {
      id: item.id,
      kitchenId,
      kitchenName,
      name: item.name,
      description: item.description,
      price: item.price,
      category: item.category,
      imageUrl: item.imageUrl,
    };

    toggleMenuItemFavorite(favoriteItem);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <CartButton variant="pill" />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#E85D04" />
        }>
        <Text style={styles.title}>{kitchenName}</Text>
        <Text style={styles.subtitle}>Artisanal Menu</Text>

        <View style={styles.groupActions}>
          {isGroupMode && groupSession ? (
            <View style={styles.groupBanner}>
              <Text style={styles.groupBannerLabel}>Group Order</Text>
              <Text style={styles.groupCode}>{groupSession.groupOrderCode}</Text>
              <TextInput
                value={nameDraft}
                onChangeText={setNameDraft}
                onBlur={() => {
                  if (nameDraft.trim()) setParticipantName(nameDraft.trim());
                }}
                placeholder="Your name for this bag"
                placeholderTextColor="#A8988C"
                style={styles.nameInput}
              />
              <TouchableOpacity
                style={styles.shareCodeButton}
                activeOpacity={0.85}
                onPress={() => void handleShareCode()}>
                <Text style={styles.shareCodeButtonText}>Share Code</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.startGroupButton}
              activeOpacity={0.85}
              disabled={startingGroup}
              onPress={() => void handleStartGroupOrder()}>
              {startingGroup ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.startGroupButtonText}>Start Group Order</Text>
              )}
            </TouchableOpacity>
          )}
        </View>

        {activePromotion ? (
          <View style={styles.promoBanner}>
            {promoBannerUrl ? (
              <Image
                source={{ uri: promoBannerUrl }}
                style={styles.promoImage}
                contentFit="cover"
                transition={200}
                cachePolicy="memory-disk"
              />
            ) : (
              <View style={styles.promoImagePlaceholder}>
                <Ionicons name="megaphone-outline" size={28} color="#E85D04" />
              </View>
            )}
            <View style={styles.promoOverlay}>
              <Text style={styles.promoTitle}>{activePromotion.title}</Text>
              <Text style={styles.promoDescription}>{activePromotion.description}</Text>
            </View>
          </View>
        ) : null}

        {loading ? (
          <View style={styles.loadingBlock}>
            <ActivityIndicator size="large" color="#E85D04" />
            <Text style={styles.loadingText}>Loading menu…</Text>
          </View>
        ) : (
          <>
            {usingFallback ? (
              <Text style={styles.fallbackNote}>
                Showing sample menu — add items in your kitchen dashboard to go live.
              </Text>
            ) : null}

            {groupedMenu.map(([category, categoryItems]) => (
              <View key={category} style={styles.categorySection}>
                <Text style={styles.categoryTitle}>{category}</Text>

                {categoryItems.map((item) => {
                  const quantity = getQuantity(item.id);
                  const favorite = isMenuItemFavorite(kitchenId, item.id);

                  return (
                    <View key={item.id} style={styles.menuItem}>
                      <MenuItemImage imageUrl={item.imageUrl} size={80} borderRadius={14} />

                      <View style={styles.itemBody}>
                        <View style={styles.itemInfo}>
                          <View style={styles.itemTitleRow}>
                            <Text style={styles.itemName}>{item.name}</Text>
                            <TouchableOpacity
                              style={styles.favoriteButton}
                              activeOpacity={0.85}
                              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                              accessibilityRole="button"
                              accessibilityLabel={
                                favorite ? 'Remove from favorites' : 'Add to favorites'
                              }
                              onPress={() => handleToggleMenuItemFavorite(item)}>
                              <Ionicons
                                name={favorite ? 'heart' : 'heart-outline'}
                                size={20}
                                color={favorite ? '#E85D04' : '#8A8A8A'}
                              />
                            </TouchableOpacity>
                          </View>
                          <Text style={styles.itemDescription}>{item.description}</Text>
                          <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
                        </View>

                        {quantity > 0 && !isGroupMode ? (
                          <View style={styles.quantityControls}>
                            <TouchableOpacity
                              style={styles.quantityButton}
                              activeOpacity={0.85}
                              onPress={() =>
                                decrementItem(getCartLineId(kitchenId, item.id))
                              }>
                              <Ionicons name="remove" size={18} color="#E85D04" />
                            </TouchableOpacity>
                            <Text style={styles.quantityText}>{quantity}</Text>
                            <TouchableOpacity
                              style={styles.quantityButton}
                              activeOpacity={0.85}
                              onPress={() => void handleAddItem(item)}>
                              <Ionicons name="add" size={18} color="#E85D04" />
                            </TouchableOpacity>
                          </View>
                        ) : (
                          <TouchableOpacity
                            style={styles.addButton}
                            activeOpacity={0.85}
                            disabled={addingGroupItemId === item.id}
                            onPress={() => void handleAddItem(item)}>
                            {addingGroupItemId === item.id ? (
                              <ActivityIndicator color="#FFFFFF" />
                            ) : (
                              <Text style={styles.addButtonText}>
                                {isGroupMode
                                  ? quantity > 0
                                    ? `Add · ${quantity}`
                                    : 'Add to Group'
                                  : 'Add'}
                              </Text>
                            )}
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
            ))}
          </>
        )}
      </ScrollView>

      {(isGroupMode ? groupItemCount > 0 : itemCount > 0) ? (
        <View style={styles.checkoutFooter}>
          <TouchableOpacity
            style={styles.checkoutButton}
            activeOpacity={0.85}
            onPress={() => router.push('/cart')}>
            <Text style={styles.checkoutButtonText}>
              {isGroupMode
                ? `View Group Cart (${groupItemCount})`
                : `View Cart (${itemCount})`}
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF9F5' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderColor: '#F0E6DE',
  },
  backButton: { padding: 8, marginLeft: -8 },
  backButtonText: { fontSize: 16, color: '#E85D04', fontWeight: 'bold' },
  scrollContent: { padding: 24, paddingBottom: 120 },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    color: '#8A8A8A',
    marginBottom: 20,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  groupActions: {
    marginBottom: 16,
  },
  startGroupButton: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  startGroupButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  groupBanner: {
    backgroundColor: '#FFF3EB',
    borderWidth: 1,
    borderColor: '#E85D04',
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },
  groupBannerLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#E85D04',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  groupCode: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1A1A1A',
    letterSpacing: 3,
  },
  nameInput: {
    borderWidth: 1,
    borderColor: '#F0E6DE',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#1A1A1A',
  },
  shareCodeButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#E85D04',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  shareCodeButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  promoBanner: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#F0E6DE',
    backgroundColor: '#FFFFFF',
  },
  promoImage: {
    width: '100%',
    height: 140,
  },
  promoImagePlaceholder: {
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF0E6',
  },
  promoOverlay: {
    padding: 16,
    gap: 6,
  },
  promoTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  promoDescription: {
    fontSize: 14,
    color: '#6B6B6B',
    lineHeight: 20,
  },
  loadingBlock: {
    alignItems: 'center',
    paddingVertical: 48,
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: '#8A8A8A',
    fontWeight: '600',
  },
  fallbackNote: {
    fontSize: 13,
    color: '#8A8A8A',
    marginBottom: 16,
    lineHeight: 18,
  },
  categorySection: {
    marginBottom: 8,
  },
  categoryTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#E85D04',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  menuItem: {
    flexDirection: 'row',
    gap: 14,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F0E6DE',
  },
  itemBody: {
    flex: 1,
    gap: 10,
  },
  itemInfo: {
    flex: 1,
  },
  itemTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 4,
  },
  itemName: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  favoriteButton: {
    padding: 2,
    marginTop: 1,
  },
  itemDescription: {
    fontSize: 13,
    color: '#6B6B6B',
    marginBottom: 8,
    lineHeight: 18,
  },
  itemPrice: { fontSize: 16, fontWeight: '700', color: '#2E9E44' },
  addButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#E85D04',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
  },
  addButtonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 10,
    backgroundColor: '#FFF9F5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F0E6DE',
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  quantityText: {
    minWidth: 20,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  checkoutFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 24,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderColor: '#F0E6DE',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 10,
  },
  checkoutButton: {
    backgroundColor: '#1A1A1A',
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
  },
  checkoutButtonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
