import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useOrderStore } from '@/store/useOrderStore';

export default function OrderTrackingScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const orderId = Array.isArray(id) ? id[0] : id;
  const order = useOrderStore((state) =>
    orderId ? state.getOrderById(orderId) : undefined,
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          activeOpacity={0.85}>
          <Text style={styles.backButtonText}>← Orders</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Track Order</Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.content}>
        <View style={styles.card}>
          {order ? (
            <>
              <Text style={styles.kitchenName}>{order.kitchenName}</Text>
              <Text style={styles.orderId}>
                Order #{order.id.slice(-6).toUpperCase()}
              </Text>
              <Text style={styles.status}>Status: {order.status}</Text>
              <Text style={styles.stubMessage}>
                Live tracking map and step-by-step progress will be added here.
              </Text>
            </>
          ) : (
            <Text style={styles.stubMessage}>Order not found.</Text>
          )}
        </View>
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
  content: {
    flex: 1,
    padding: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F0E6DE',
    gap: 8,
  },
  kitchenName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  orderId: {
    fontSize: 14,
    color: '#8A8A8A',
  },
  status: {
    fontSize: 16,
    fontWeight: '700',
    color: '#E85D04',
    marginTop: 4,
  },
  stubMessage: {
    fontSize: 15,
    color: '#6B6B6B',
    lineHeight: 22,
    marginTop: 12,
  },
});
