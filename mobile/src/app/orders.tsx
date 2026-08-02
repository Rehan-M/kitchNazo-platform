import { useRouter } from 'expo-router';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Order, OrderStatus, useOrderStore } from '@/store/useOrderStore';

function formatPrice(amount: number) {
  return `$${amount.toFixed(2)}`;
}

function formatDate(date: Date) {
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function getStatusStyle(status: OrderStatus) {
  switch (status) {
    case 'Delivered':
      return { badge: styles.badgeDelivered, text: styles.badgeTextDelivered };
    case 'Out for Delivery':
      return { badge: styles.badgeDelivery, text: styles.badgeTextDelivery };
    case 'Preparing':
    default:
      return { badge: styles.badgePreparing, text: styles.badgeTextPreparing };
  }
}

function OrderCard({
  order,
  onTrack,
}: {
  order: Order;
  onTrack: () => void;
}) {
  const statusStyle = getStatusStyle(order.status);

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.kitchenName}>{order.kitchenName}</Text>
        <View style={[styles.badge, statusStyle.badge]}>
          <Text style={[styles.badgeText, statusStyle.text]}>{order.status}</Text>
        </View>
      </View>

      <Text style={styles.orderDate}>{formatDate(order.timestamp)}</Text>

      <View style={styles.cardFooter}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>{formatPrice(order.total)}</Text>
      </View>

      <TouchableOpacity
        style={styles.trackButton}
        activeOpacity={0.85}
        onPress={onTrack}>
        <Text style={styles.trackButtonText}>Track Order</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function OrdersScreen() {
  const router = useRouter();
  const orders = useOrderStore((state) => state.orders);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          activeOpacity={0.85}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order History</Text>
        <View style={styles.headerSpacer} />
      </View>

      {orders.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📦</Text>
          <Text style={styles.emptyTitle}>No orders yet</Text>
          <Text style={styles.emptyMessage}>
            Place your first order from a kitchen menu and it will appear here.
          </Text>
          <TouchableOpacity
            style={styles.homeButton}
            activeOpacity={0.85}
            onPress={() => router.replace('/(tabs)')}>
            <Text style={styles.homeButtonText}>Browse Kitchens</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          {orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onTrack={() =>
                router.push({
                  pathname: '/order-tracking/[id]',
                  params: { id: order.id },
                })
              }
            />
          ))}
        </ScrollView>
      )}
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
    gap: 16,
    paddingBottom: 32,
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 8,
  },
  kitchenName: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  badgePreparing: {
    backgroundColor: '#FFF1E8',
  },
  badgeTextPreparing: {
    color: '#E85D04',
  },
  badgeDelivery: {
    backgroundColor: '#E8F4FD',
  },
  badgeTextDelivery: {
    color: '#1A6FB5',
  },
  badgeDelivered: {
    backgroundColor: '#E8F7EC',
  },
  badgeTextDelivered: {
    color: '#2E9E44',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  orderDate: {
    fontSize: 14,
    color: '#8A8A8A',
    marginBottom: 14,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 15,
    color: '#6B6B6B',
  },
  totalValue: {
    fontSize: 17,
    fontWeight: '800',
    color: '#2E9E44',
  },
  trackButton: {
    backgroundColor: '#E85D04',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  trackButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    gap: 12,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1A1A1A',
    textAlign: 'center',
  },
  emptyMessage: {
    fontSize: 16,
    color: '#6B6B6B',
    lineHeight: 24,
    textAlign: 'center',
    marginBottom: 12,
  },
  homeButton: {
    backgroundColor: '#E85D04',
    paddingHorizontal: 28,
    paddingVertical: 16,
    borderRadius: 14,
    shadowColor: '#E85D04',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 6,
  },
  homeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
