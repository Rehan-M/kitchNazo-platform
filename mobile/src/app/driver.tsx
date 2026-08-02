import { useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const BRAND_COLOR = '#E85D04';
const SUCCESS_COLOR = '#2E9E44';

const DRIVER_ID = 'a528f6c9-e7b7-40cd-a331-2821acdb0a99';
const ORDER_ID = 'd4a6c95a-b420-40e7-9ea6-47fc6f7a78e4';
const KITCHEN_ADDRESS = '456 Customer Ave, Hamilton';
const ACCEPT_URL = `http://10.0.2.2:3000/drivers/${DRIVER_ID}/accept/${ORDER_ID}`;
const DELIVER_URL = `http://10.0.2.2:3000/drivers/${DRIVER_ID}/deliver/${ORDER_ID}`;

type OrderStatus = 'PREPARING' | 'OUT_FOR_DELIVERY' | 'DELIVERED';

export default function DriverHandoffScreen() {
  const [orderStatus, setOrderStatus] = useState<OrderStatus>('PREPARING');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleClaimDelivery = async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch(ACCEPT_URL, {
        method: 'PATCH',
      });

      if (response.ok) {
        setOrderStatus('OUT_FOR_DELIVERY');
      } else {
        setErrorMessage('Unable to claim delivery. Please try again.');
      }
    } catch {
      setErrorMessage('Network error. Check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkDelivered = async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch(DELIVER_URL, {
        method: 'PATCH',
      });

      if (response.ok) {
        setOrderStatus('DELIVERED');
      } else {
        setErrorMessage('Unable to mark as delivered. Please try again.');
      }
    } catch {
      setErrorMessage('Network error. Check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const isPreparing = orderStatus === 'PREPARING';
  const isOutForDelivery = orderStatus === 'OUT_FOR_DELIVERY';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Driver Handoff</Text>
        <Text style={styles.headerSubtitle}>
          {isPreparing
            ? 'New delivery ready for pickup'
            : isOutForDelivery
              ? 'You are en route to the customer'
              : 'Delivery completed'}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>
          {isPreparing
            ? 'Available Delivery Job'
            : isOutForDelivery
              ? 'Active Delivery'
              : 'Delivered'}
        </Text>

        {isOutForDelivery && (
          <Text style={styles.routeText}>
            Driver is on route to the customer.
          </Text>
        )}

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Order ID</Text>
          <Text style={styles.detailValue}>{ORDER_ID}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Kitchen Address</Text>
          <Text style={styles.detailValue}>{KITCHEN_ADDRESS}</Text>
        </View>

        {isPreparing && (
          <TouchableOpacity
            style={[styles.claimButton, isLoading && styles.buttonDisabled]}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Claim Delivery"
            onPress={handleClaimDelivery}
            disabled={isLoading}>
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.claimButtonText}>Claim Delivery</Text>
            )}
          </TouchableOpacity>
        )}

        {isOutForDelivery && (
          <TouchableOpacity
            style={[styles.deliverButton, isLoading && styles.buttonDisabled]}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Mark as Delivered"
            onPress={handleMarkDelivered}
            disabled={isLoading}>
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.deliverButtonText}>Mark as Delivered</Text>
            )}
          </TouchableOpacity>
        )}

        {orderStatus === 'DELIVERED' && (
          <View style={styles.deliveredBadge}>
            <Text style={styles.deliveredBadgeText}>Order Delivered</Text>
          </View>
        )}
      </View>

      {errorMessage ? (
        <Text style={styles.errorText}>{errorMessage}</Text>
      ) : (
        <Text style={styles.helperText}>Only visible to registered drivers</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF9F5',
    paddingHorizontal: 24,
    paddingTop: 64,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 28,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1A1A1A',
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#5C5C5C',
    lineHeight: 22,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 22,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#F0E6DE',
  },
  cardLabel: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  routeText: {
    fontSize: 15,
    color: '#2E6B3E',
    fontWeight: '500',
    marginBottom: 16,
    lineHeight: 22,
  },
  detailRow: {
    marginBottom: 16,
  },
  detailLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8A8A8A',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#2A2A2A',
    lineHeight: 22,
  },
  claimButton: {
    backgroundColor: BRAND_COLOR,
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: BRAND_COLOR,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 6,
  },
  claimButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  deliverButton: {
    backgroundColor: SUCCESS_COLOR,
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: SUCCESS_COLOR,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.24,
    shadowRadius: 12,
    elevation: 6,
  },
  deliverButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  deliveredBadge: {
    backgroundColor: '#E8F7EC',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#B8E0C1',
  },
  deliveredBadgeText: {
    color: SUCCESS_COLOR,
    fontSize: 17,
    fontWeight: '700',
  },
  helperText: {
    marginTop: 16,
    fontSize: 13,
    color: '#8A8A8A',
    textAlign: 'center',
    lineHeight: 18,
  },
  errorText: {
    marginTop: 16,
    fontSize: 13,
    color: '#C62828',
    textAlign: 'center',
    lineHeight: 18,
  },
});
