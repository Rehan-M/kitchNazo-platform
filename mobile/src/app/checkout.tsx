import { MenuItemImage } from '@/components/menu-item-image';
import { useAuth, useUser } from '@clerk/clerk-expo';
import { useRouter, useFocusEffect } from 'expo-router';
import { useStripe } from '@stripe/stripe-react-native';
import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getAuthenticatedHeaders } from '@/lib/clerk-auth';
import { apiFetch, formatApiError } from '@/lib/api-client';
import { getKitchenPickupInfo } from '@/constants/kitchens';
import {
  type FulfillmentType,
  groupCartItemsByKitchen,
  useCartStore,
} from '@/store/useCartStore';
import { useGroupOrderStore } from '@/store/useGroupOrderStore';
import { checkoutGroupOrder } from '@/lib/group-order-api';

function formatPrice(amount: number) {
  return `$${amount.toFixed(2)}`;
}

async function createOrder(
  getToken: () => Promise<string | null>,
  payload: {
    kitchenId: string;
    items: Array<{
      menuItemId: string;
      name: string;
      quantity: number;
      price: number;
    }>;
    subtotal: number;
    deliveryAddress: string;
    fulfillmentType: FulfillmentType;
    customerName?: string;
  },
): Promise<{ orderId: string; clientSecret: string }> {
  const headers = await getAuthenticatedHeaders(getToken);

  // Nest validates max 2 decimal places — round before send.
  const body = {
    ...payload,
    subtotal: Math.round(payload.subtotal * 100) / 100,
    items: payload.items.map((item) => ({
      ...item,
      price: Math.round(item.price * 100) / 100,
    })),
  };

  const response = await apiFetch('/orders', {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const raw = await response.text();
    let detail = raw;

    try {
      const parsed = JSON.parse(raw) as { message?: string | string[] };
      if (typeof parsed.message === 'string') {
        detail = parsed.message;
      } else if (Array.isArray(parsed.message)) {
        detail = parsed.message.join(', ');
      }
    } catch {
      // keep raw body
    }

    throw new Error(
      `Failed to create order (${response.status}): ${detail || response.statusText}`,
    );
  }

  const data: { order: { id: string }; clientSecret: string } =
    await response.json();

  return { orderId: data.order.id, clientSecret: data.clientSecret };
}

async function confirmOrderPayment(
  getToken: () => Promise<string | null>,
  orderId: string,
): Promise<void> {
  const headers = await getAuthenticatedHeaders(getToken, {
    includeJsonContentType: false,
  });
  const response = await apiFetch(`/orders/${orderId}/confirm-payment`, {
    method: 'POST',
    headers,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Failed to confirm payment (${response.status}): ${message}`);
  }
}

async function confirmOrderPaymentWithRetry(
  getToken: () => Promise<string | null>,
  orderId: string,
  maxAttempts = 5,
): Promise<void> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      await confirmOrderPayment(getToken, orderId);
      return;
    } catch (error) {
      lastError = error;

      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
      }
    }
  }

  throw lastError;
}

export default function CheckoutScreen() {
  const router = useRouter();
  const { isSignedIn, getToken } = useAuth();
  const { user } = useUser();
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [isProcessing, setIsProcessing] = useState(false);
  const [fulfillmentType, setFulfillmentType] =
    useState<FulfillmentType>('delivery');
  const paymentCompletedRef = useRef(false);
  const items = useCartStore((state) => state.items);
  const getTotals = useCartStore((state) => state.getTotals);
  const clearCart = useCartStore((state) => state.clearCart);
  const groupSession = useGroupOrderStore((state) => state.session);
  const clearGroupOrder = useGroupOrderStore((state) => state.clearGroupOrder);
  const isGroupCheckout =
    Boolean(groupSession?.groupOrderCode) &&
    groupSession?.status === 'GROUP_OPEN' &&
    Boolean(groupSession.isHost);
  const groupedKitchens = groupCartItemsByKitchen(items);
  const orderKitchenLabel = isGroupCheckout
    ? `Group · ${groupSession?.groupOrderCode}`
    : groupedKitchens.length === 0
      ? 'Your Kitchen'
      : groupedKitchens.length === 1
        ? groupedKitchens[0].kitchenName
        : `${groupedKitchens.length} kitchens`;

  const { subtotal, deliveryFee, serviceFee, total } = (() => {
    if (!isGroupCheckout || !groupSession) {
      return getTotals(fulfillmentType);
    }

    const groupSubtotal = Math.round(groupSession.subtotal * 100) / 100;
    const groupServiceFee = Math.round(groupSubtotal * 0.1 * 100) / 100;
    const groupDelivery =
      fulfillmentType === 'delivery' && groupSubtotal > 0 ? 3.99 : 0;

    return {
      subtotal: groupSubtotal,
      deliveryFee: groupDelivery,
      serviceFee: groupServiceFee,
      total: Math.round((groupSubtotal + groupServiceFee + groupDelivery) * 100) / 100,
    };
  })();
  const kitchenGroup = groupedKitchens[0];
  const pickupInfo = isGroupCheckout
    ? getKitchenPickupInfo(groupSession?.kitchenId ?? 'default')
    : kitchenGroup
      ? getKitchenPickupInfo(kitchenGroup.kitchenId)
      : getKitchenPickupInfo('default');
  const isPickup = fulfillmentType === 'pickup';
  const fulfillmentAddress = isPickup
    ? pickupInfo.address
    : '123 Main Street, Hamilton';
  const fulfillmentEta = isPickup
    ? pickupInfo.pickupReadyMinutes
    : '15-25 min';

  useFocusEffect(
    useCallback(() => {
      if (paymentCompletedRef.current) {
        return;
      }

      const hasItems = isGroupCheckout
        ? (groupSession?.items.length ?? 0) > 0
        : items.length > 0;

      if (!hasItems && !isProcessing) {
        router.replace('/(tabs)');
      }
    }, [
      groupSession?.items.length,
      isGroupCheckout,
      items.length,
      isProcessing,
      router,
    ]),
  );

  const handlePlaceOrder = async () => {
    const hasItems = isGroupCheckout
      ? (groupSession?.items.length ?? 0) > 0
      : items.length > 0;

    if (!hasItems || isProcessing) {
      return;
    }

    if (!isSignedIn) {
      router.push('/(auth)/sign-in');
      return;
    }

    setIsProcessing(true);

    try {
      const customerName =
        user?.fullName?.trim() ||
        [user?.firstName, user?.lastName].filter(Boolean).join(' ').trim() ||
        undefined;

      let orderId: string;
      let clientSecret: string;

      if (isGroupCheckout && groupSession?.groupOrderCode) {
        const result = await checkoutGroupOrder(
          getToken,
          groupSession.groupOrderCode,
          {
            deliveryAddress: fulfillmentAddress,
            fulfillmentType,
            customerName,
          },
        );
        orderId = result.orderId;
        clientSecret = result.clientSecret;
      } else {
        if (groupedKitchens.length !== 1) {
          console.error(
            '[checkout] Checkout currently supports one kitchen per order.',
          );
          return;
        }

        const kitchenGroup = groupedKitchens[0];
        const result = await createOrder(getToken, {
          kitchenId: kitchenGroup.kitchenId,
          items: items.map((item) => ({
            menuItemId: item.menuItemId,
            name: item.name,
            quantity: item.quantity,
            price: item.price,
          })),
          subtotal,
          deliveryAddress: fulfillmentAddress,
          fulfillmentType,
          customerName,
        });
        orderId = result.orderId;
        clientSecret = result.clientSecret;
      }

      const { error: initError } = await initPaymentSheet({
        merchantDisplayName: 'KitcheNazo',
        paymentIntentClientSecret: clientSecret,
      });

      if (initError) {
        console.error('[checkout] initPaymentSheet error:', initError);
        return;
      }

      const { error: presentError } = await presentPaymentSheet();

      if (presentError) {
        console.error('[checkout] presentPaymentSheet error:', presentError);
        return;
      }

      await confirmOrderPaymentWithRetry(getToken, orderId);

      console.log('[checkout] Payment completed successfully');

      const orderTotal = formatPrice(total);
      const orderKitchen = orderKitchenLabel;

      paymentCompletedRef.current = true;
      clearCart();
      clearGroupOrder();
      router.replace({
        pathname: '/order-confirmed',
        params: { total: orderTotal, kitchen: orderKitchen },
      });
    } catch (error) {
      const message = formatApiError(error);
      console.error('[checkout] Payment error:', message, error);
      Alert.alert('Checkout failed', message);
    } finally {
      if (!paymentCompletedRef.current) {
        setIsProcessing(false);
      }
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          activeOpacity={0.85}>
          <Text style={styles.backButtonText}>← Menu</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>How would you like your order?</Text>
          <View style={styles.fulfillmentToggle}>
            <TouchableOpacity
              style={[
                styles.fulfillmentOption,
                !isPickup && styles.fulfillmentOptionActive,
              ]}
              activeOpacity={0.85}
              onPress={() => setFulfillmentType('delivery')}>
              <Text style={styles.fulfillmentIcon}>🚚</Text>
              <Text
                style={[
                  styles.fulfillmentOptionTitle,
                  !isPickup && styles.fulfillmentOptionTitleActive,
                ]}>
                Delivery
              </Text>
              <Text style={styles.fulfillmentOptionHint}>+$3.99 fee</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.fulfillmentOption,
                isPickup && styles.fulfillmentOptionActive,
              ]}
              activeOpacity={0.85}
              onPress={() => setFulfillmentType('pickup')}>
              <Text style={styles.fulfillmentIcon}>🛍️</Text>
              <Text
                style={[
                  styles.fulfillmentOptionTitle,
                  isPickup && styles.fulfillmentOptionTitleActive,
                ]}>
                Pickup
              </Text>
              <Text style={styles.fulfillmentOptionHint}>No delivery fee</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            {isPickup ? 'Pickup Details' : 'Delivery Details'}
          </Text>
          <View style={styles.detailRow}>
            <Text style={styles.detailIcon}>{isPickup ? '🏪' : '📍'}</Text>
            <View style={styles.detailTextBlock}>
              <Text style={styles.detailLabel}>
                {isPickup ? 'Pick up at' : 'Deliver to'}
              </Text>
              <Text style={styles.detailValue}>{fulfillmentAddress}</Text>
            </View>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailIcon}>⏱️</Text>
            <View style={styles.detailTextBlock}>
              <Text style={styles.detailLabel}>
                {isPickup ? 'Ready for pickup in' : 'Estimated delivery'}
              </Text>
              <Text style={styles.detailValue}>{fulfillmentEta}</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Order Summary</Text>

          {isGroupCheckout && groupSession ? (
            groupSession.participants.map((bucket) => (
              <View key={bucket.participantName} style={styles.kitchenGroup}>
                <Text style={styles.kitchenName}>{bucket.participantName}</Text>
                {bucket.items.map((item, index) => (
                  <View
                    key={`${item.menuItemId}-${index}`}
                    style={styles.orderItemRow}>
                    <View style={styles.orderItemInfo}>
                      <Text style={styles.orderItemName}>{item.name}</Text>
                      <Text style={styles.orderItemQty}>Qty: {item.quantity}</Text>
                    </View>
                    <Text style={styles.orderItemPrice}>
                      {formatPrice(item.price * item.quantity)}
                    </Text>
                  </View>
                ))}
              </View>
            ))
          ) : items.length === 0 ? (
            <Text style={styles.emptyCartText}>
              Your cart is empty. Add items from the menu to continue.
            </Text>
          ) : (
            groupedKitchens.map((group) => (
              <View key={group.kitchenId} style={styles.kitchenGroup}>
                <Text style={styles.kitchenName}>{group.kitchenName}</Text>
                {group.items.map((item) => (
                  <View key={item.id} style={styles.orderItemRow}>
                    <MenuItemImage imageUrl={item.imageUrl} size={44} borderRadius={10} />
                    <View style={styles.orderItemInfo}>
                      <Text style={styles.orderItemName}>{item.name}</Text>
                      <Text style={styles.orderItemQty}>Qty: {item.quantity}</Text>
                    </View>
                    <Text style={styles.orderItemPrice}>
                      {formatPrice(item.price * item.quantity)}
                    </Text>
                  </View>
                ))}
              </View>
            ))
          )}

          <View style={styles.divider} />

          <View style={styles.receiptBlock}>
            <View style={styles.costRow}>
              <Text style={styles.costLabel}>Subtotal</Text>
              <Text style={styles.costValue}>{formatPrice(subtotal)}</Text>
            </View>
            <View style={styles.costRow}>
              <Text style={styles.costLabel}>Delivery Fee</Text>
              <Text style={styles.costValue}>
                {isPickup ? 'Free' : formatPrice(deliveryFee)}
              </Text>
            </View>
            <View style={styles.costRow}>
              <Text style={styles.costLabel}>Service Fee (10%)</Text>
              <Text style={styles.costValue}>{formatPrice(serviceFee)}</Text>
            </View>

            <View style={styles.totalDivider} />

            <View style={styles.costRow}>
              <Text style={styles.totalLabel}>Final Total</Text>
              <Text style={styles.totalValue}>{formatPrice(total)}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.placeOrderButton,
            ((isGroupCheckout
              ? (groupSession?.items.length ?? 0) === 0
              : items.length === 0) ||
              isProcessing) &&
              styles.placeOrderButtonDisabled,
          ]}
          activeOpacity={0.85}
          disabled={
            (isGroupCheckout
              ? (groupSession?.items.length ?? 0) === 0
              : items.length === 0) || isProcessing
          }
          onPress={handlePlaceOrder}>
          {isProcessing ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.placeOrderText}>
              Place Order · {formatPrice(total)}
            </Text>
          )}
        </TouchableOpacity>
      </View>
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
    width: 72,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 24,
    gap: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F0E6DE',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 16,
  },
  fulfillmentToggle: {
    flexDirection: 'row',
    gap: 12,
  },
  fulfillmentOption: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#F0E6DE',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: 'center',
    backgroundColor: '#FFF9F5',
  },
  fulfillmentOptionActive: {
    borderColor: '#E85D04',
    backgroundColor: '#FFF3EB',
  },
  fulfillmentIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  fulfillmentOptionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#6B6B6B',
  },
  fulfillmentOptionTitleActive: {
    color: '#E85D04',
  },
  fulfillmentOptionHint: {
    marginTop: 4,
    fontSize: 12,
    color: '#8A8A8A',
    fontWeight: '600',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 14,
  },
  detailIcon: {
    fontSize: 20,
    marginTop: 2,
  },
  detailTextBlock: {
    flex: 1,
    gap: 2,
  },
  detailLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8A8A8A',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#2A2A2A',
    lineHeight: 22,
  },
  kitchenName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#E85D04',
    marginBottom: 10,
  },
  kitchenGroup: {
    marginBottom: 16,
  },
  emptyCartText: {
    fontSize: 15,
    color: '#8A8A8A',
    lineHeight: 22,
    marginBottom: 8,
  },
  orderItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  orderItemInfo: {
    flex: 1,
    gap: 4,
  },
  orderItemName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A1A1A',
    lineHeight: 20,
  },
  orderItemQty: {
    fontSize: 13,
    color: '#8A8A8A',
  },
  orderItemPrice: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2E9E44',
  },
  divider: {
    height: 1,
    backgroundColor: '#F0E6DE',
    marginVertical: 14,
  },
  receiptBlock: {
    marginTop: 4,
    paddingTop: 4,
  },
  costRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  costLabel: {
    fontSize: 15,
    color: '#6B6B6B',
  },
  costValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2E9E44',
  },
  totalDivider: {
    height: 1,
    backgroundColor: '#E0D5CC',
    marginTop: 6,
    marginBottom: 14,
  },
  totalLabel: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2E9E44',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0E6DE',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 10,
  },
  placeOrderButton: {
    backgroundColor: '#E85D04',
    paddingVertical: 18,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#E85D04',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 6,
  },
  placeOrderButtonDisabled: {
    opacity: 0.5,
  },
  placeOrderText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
