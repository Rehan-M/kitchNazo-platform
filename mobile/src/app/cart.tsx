import { groupCartItemsByKitchen, useCartStore } from '@/store/useCartStore';
import { useGroupOrderStore } from '@/store/useGroupOrderStore';
import {
  fetchGroupOrder,
  formatApiError,
} from '@/lib/group-order-api';
import { useAuth } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

function formatPrice(amount: number) {
  return `$${amount.toFixed(2)}`;
}

export default function CartScreen() {
  const router = useRouter();
  const { getToken, isSignedIn } = useAuth();
  const getTokenRef = useRef(getToken);
  getTokenRef.current = getToken;

  const items = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);
  const decrementItem = useCartStore((state) => state.decrementItem);
  const getTotals = useCartStore((state) => state.getTotals);
  const groupSession = useGroupOrderStore((state) => state.session);
  const setGroupSession = useGroupOrderStore((state) => state.setSession);
  const isHost = useGroupOrderStore((state) => state.isHost);

  const [refreshing, setRefreshing] = useState(false);
  const refreshingRef = useRef(false);

  const groupOrderCode = groupSession?.groupOrderCode ?? null;
  const isGroupCart =
    Boolean(groupOrderCode) && groupSession?.status === 'GROUP_OPEN';

  const { subtotal, total, itemCount } = getTotals();
  const groupedKitchens = groupCartItemsByKitchen(items);

  const refreshGroupCart = useCallback(async () => {
    if (!groupOrderCode || !isSignedIn || refreshingRef.current) {
      return;
    }

    refreshingRef.current = true;
    setRefreshing(true);
    try {
      const session = await fetchGroupOrder(
        () => getTokenRef.current(),
        groupOrderCode,
      );
      setGroupSession(session);
    } catch (error) {
      Alert.alert('Refresh failed', formatApiError(error));
    } finally {
      refreshingRef.current = false;
      setRefreshing(false);
    }
  }, [groupOrderCode, isSignedIn, setGroupSession]);

  // Load once when the screen focuses — do not depend on unstable Clerk getToken.
  useFocusEffect(
    useCallback(() => {
      if (!groupOrderCode || !isSignedIn) {
        return;
      }
      void refreshGroupCart();
    }, [groupOrderCode, isSignedIn, refreshGroupCart]),
  );

  const groupItemCount =
    groupSession?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          activeOpacity={0.85}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isGroupCart ? 'Group Cart' : 'Your Cart'}
        </Text>
        {isGroupCart ? (
          <TouchableOpacity
            onPress={() => void refreshGroupCart()}
            style={styles.refreshButton}
            activeOpacity={0.85}>
            {refreshing ? (
              <ActivityIndicator size="small" color="#E85D04" />
            ) : (
              <Ionicons name="refresh" size={20} color="#E85D04" />
            )}
          </TouchableOpacity>
        ) : (
          <View style={styles.headerSpacer} />
        )}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          isGroupCart ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void refreshGroupCart()}
              tintColor="#E85D04"
            />
          ) : undefined
        }>
        {isGroupCart && groupSession ? (
          <>
            <View style={styles.groupMeta}>
              <Text style={styles.groupMetaLabel}>Share code</Text>
              <Text style={styles.groupMetaCode}>{groupSession.groupOrderCode}</Text>
              <Text style={styles.groupMetaHint}>
                Pull to refresh to see items friends added.
              </Text>
            </View>

            {groupSession.participants.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="people-outline" size={48} color="#C4B8AE" />
                <Text style={styles.emptyTitle}>No items yet</Text>
                <Text style={styles.emptyText}>
                  Add dishes from the kitchen menu. Friends can join with the code
                  above.
                </Text>
              </View>
            ) : (
              groupSession.participants.map((bucket) => (
                <View key={bucket.participantName} style={styles.kitchenCard}>
                  <Text style={styles.participantName}>{bucket.participantName}</Text>
                  {bucket.items.map((item, index) => (
                    <View
                      key={`${item.menuItemId}-${index}`}
                      style={styles.cartRow}>
                      <View style={styles.cartRowInfo}>
                        <Text style={styles.itemName}>{item.name}</Text>
                        <Text style={styles.itemPrice}>
                          Qty {item.quantity} · {formatPrice(item.price)} each
                        </Text>
                      </View>
                      <Text style={styles.lineTotal}>
                        {formatPrice(item.price * item.quantity)}
                      </Text>
                    </View>
                  ))}
                  <Text style={styles.bucketSubtotal}>
                    Subtotal {formatPrice(bucket.subtotal)}
                  </Text>
                </View>
              ))
            )}
          </>
        ) : items.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="cart-outline" size={48} color="#C4B8AE" />
            <Text style={styles.emptyTitle}>Your cart is empty</Text>
            <Text style={styles.emptyText}>
              Browse kitchens and add items from different menus. Everything
              stays here while you shop around.
            </Text>
            <TouchableOpacity
              style={styles.browseButton}
              activeOpacity={0.85}
              onPress={() => router.replace('/(tabs)')}>
              <Text style={styles.browseButtonText}>Browse Kitchens</Text>
            </TouchableOpacity>
          </View>
        ) : (
          groupedKitchens.map((group) => (
            <View key={group.kitchenId} style={styles.kitchenCard}>
              <Text style={styles.kitchenName}>{group.kitchenName}</Text>

              {group.items.map((item) => (
                <View key={item.id} style={styles.cartRow}>
                  <View style={styles.cartRowInfo}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <Text style={styles.itemPrice}>
                      {formatPrice(item.price)} each
                    </Text>
                  </View>

                  <View style={styles.quantityControls}>
                    <TouchableOpacity
                      style={styles.quantityButton}
                      activeOpacity={0.85}
                      onPress={() => decrementItem(item.id)}>
                      <Ionicons name="remove" size={18} color="#E85D04" />
                    </TouchableOpacity>

                    <Text style={styles.quantityText}>{item.quantity}</Text>

                    <TouchableOpacity
                      style={styles.quantityButton}
                      activeOpacity={0.85}
                      onPress={() =>
                        addItem(
                          {
                            id: item.menuItemId,
                            name: item.name,
                            price: item.price,
                          },
                          {
                            id: item.kitchenId,
                            name: item.kitchenName,
                          },
                        )
                      }>
                      <Ionicons name="add" size={18} color="#E85D04" />
                    </TouchableOpacity>
                  </View>

                  <Text style={styles.lineTotal}>
                    {formatPrice(item.price * item.quantity)}
                  </Text>
                </View>
              ))}
            </View>
          ))
        )}
      </ScrollView>

      {isGroupCart && groupSession && groupItemCount > 0 ? (
        <View style={styles.footer}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>
              {groupItemCount} {groupItemCount === 1 ? 'item' : 'items'}
            </Text>
            <Text style={styles.summaryValue}>
              {formatPrice(groupSession.subtotal)}
            </Text>
          </View>

          {isHost() ? (
            <TouchableOpacity
              style={styles.checkoutButton}
              activeOpacity={0.85}
              onPress={() => router.push('/checkout')}>
              <Text style={styles.checkoutButtonText}>
                Host Checkout · {formatPrice(groupSession.totalPrice)}
              </Text>
            </TouchableOpacity>
          ) : (
            <Text style={styles.guestHint}>
              Only the host can checkout this group order. Keep adding items —
              they will refresh on the host’s cart.
            </Text>
          )}
        </View>
      ) : null}

      {!isGroupCart && items.length > 0 ? (
        <View style={styles.footer}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>
              {itemCount} {itemCount === 1 ? 'item' : 'items'}
            </Text>
            <Text style={styles.summaryValue}>{formatPrice(subtotal)}</Text>
          </View>

          <TouchableOpacity
            style={styles.checkoutButton}
            activeOpacity={0.85}
            onPress={() => router.push('/checkout')}>
            <Text style={styles.checkoutButtonText}>
              Proceed to Checkout · {formatPrice(total)}
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFF9F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0E6DE',
  },
  backButton: {
    paddingVertical: 8,
    paddingRight: 12,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#E85D04',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  headerSpacer: {
    width: 48,
  },
  refreshButton: {
    width: 48,
    alignItems: 'flex-end',
    paddingVertical: 8,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 32,
    gap: 16,
  },
  groupMeta: {
    backgroundColor: '#FFF3EB',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E85D04',
    padding: 16,
  },
  groupMetaLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#E85D04',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  groupMetaCode: {
    marginTop: 6,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 3,
    color: '#1A1A1A',
  },
  groupMetaHint: {
    marginTop: 8,
    fontSize: 13,
    color: '#8A8A8A',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    marginTop: 16,
    fontSize: 20,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  emptyText: {
    marginTop: 8,
    fontSize: 15,
    color: '#8A8A8A',
    textAlign: 'center',
    lineHeight: 22,
  },
  browseButton: {
    marginTop: 20,
    backgroundColor: '#E85D04',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  browseButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  kitchenCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F0E6DE',
  },
  kitchenName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#E85D04',
    marginBottom: 12,
  },
  participantName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  cartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  cartRowInfo: {
    flex: 1,
    gap: 4,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  itemPrice: {
    fontSize: 13,
    color: '#8A8A8A',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F0E6DE',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF9F5',
  },
  quantityText: {
    minWidth: 20,
    textAlign: 'center',
    fontWeight: '700',
    color: '#1A1A1A',
  },
  lineTotal: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2E9E44',
  },
  bucketSubtotal: {
    marginTop: 4,
    textAlign: 'right',
    fontSize: 13,
    fontWeight: '700',
    color: '#6B6B6B',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0E6DE',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 15,
    color: '#6B6B6B',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  checkoutButton: {
    backgroundColor: '#E85D04',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  checkoutButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  guestHint: {
    fontSize: 13,
    lineHeight: 20,
    color: '#8A8A8A',
    textAlign: 'center',
  },
});
