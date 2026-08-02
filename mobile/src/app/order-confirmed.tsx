import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function OrderConfirmedScreen() {
  const router = useRouter();
  const { total, kitchen } = useLocalSearchParams<{
    total?: string;
    kitchen?: string;
  }>();

  const orderTotal = Array.isArray(total) ? total[0] : total;
  const kitchenName = Array.isArray(kitchen) ? kitchen[0] : kitchen;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.content}>
        <View style={styles.card}>
          <View style={styles.iconCircle}>
            <Text style={styles.icon}>✓</Text>
          </View>
          <Text style={styles.title}>Payment Successful!</Text>
          <Text style={styles.message}>
            Your order has been confirmed and the kitchen is preparing it now.
          </Text>

          {kitchenName ? (
            <View style={styles.detailBlock}>
              <Text style={styles.detailLabel}>Kitchen</Text>
              <Text style={styles.detailValue}>{kitchenName}</Text>
            </View>
          ) : null}

          {orderTotal ? (
            <View style={styles.detailBlock}>
              <Text style={styles.detailLabel}>Amount Paid</Text>
              <Text style={styles.detailValue}>{orderTotal}</Text>
            </View>
          ) : null}

          <Text style={styles.eta}>Estimated delivery: 15-25 min</Text>
        </View>

        <TouchableOpacity
          style={styles.homeButton}
          activeOpacity={0.85}
          onPress={() => router.replace('/(tabs)')}>
          <Text style={styles.homeButtonText}>Back to Home</Text>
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
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 24,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F0E6DE',
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#2E9E44',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  icon: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#6B6B6B',
    lineHeight: 24,
    textAlign: 'center',
    marginBottom: 20,
  },
  detailBlock: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 12,
    gap: 4,
  },
  detailLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8A8A8A',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  detailValue: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1A1A1A',
    textAlign: 'center',
  },
  eta: {
    fontSize: 15,
    fontWeight: '700',
    color: '#E85D04',
    textAlign: 'center',
    marginTop: 8,
  },
  homeButton: {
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
  homeButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
