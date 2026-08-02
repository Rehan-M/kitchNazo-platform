import { DeliveryInfoCard } from '@/components/DeliveryInfoCard';
import { SlideToConfirm } from '@/components/SlideToConfirm';
import { confirmDelivery, confirmPickup } from '@/services/orders';
import { colors } from '@/theme/colors';
import type { DriverProfile } from '@/types/driver';
import type { DeliveryJob } from '@/types/order';
import { useAuth } from '@clerk/clerk-expo';
import { useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type TripPhase = 'to_kitchen' | 'to_customer';

type Props = {
  driver: DriverProfile;
  job: DeliveryJob;
  /** Clears activeDelivery on the map / pops the ActiveDelivery route */
  onComplete: () => void;
};

export default function ActiveDeliveryScreen({ driver, job, onComplete }: Props) {
  const { getToken } = useAuth();
  const [phase, setPhase] = useState<TripPhase>('to_kitchen');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirmPickup = async () => {
    setBusy(true);
    setError(null);
    try {
      const token = await getToken();
      if (!token) throw new Error('Not signed in.');
      await confirmPickup(driver.id, job.id, token);
      setPhase('to_customer');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Pickup update failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmDelivery = async () => {
    setBusy(true);
    setError(null);
    try {
      const token = await getToken();
      if (!token) throw new Error('Not signed in.');
      await confirmDelivery(driver.id, job.id, token);
      // Clears activeDelivery → back to MapScreen looking for jobs
      onComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delivery update failed.');
      setBusy(false);
    }
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>Active delivery</Text>
        <Text style={styles.title}>
          {phase === 'to_kitchen' ? 'Head to the kitchen' : 'Head to the customer'}
        </Text>
        <Text style={styles.meta}>{job.itemsSummary}</Text>
      </View>

      <View style={styles.cards}>
        {phase === 'to_kitchen' ? (
          <DeliveryInfoCard
            title="Pickup Point"
            subtitle={job.kitchen.name}
            address={job.kitchen.address}
            latitude={job.kitchen.latitude}
            longitude={job.kitchen.longitude}
            navigateLabel="Navigate to Kitchen"
          />
        ) : null}

        <View
          style={
            phase === 'to_customer' ? styles.dropoffHighlight : undefined
          }>
          <DeliveryInfoCard
            title="Delivery Point"
            subtitle={job.customer.name}
            address={job.customer.address}
            latitude={job.customer.latitude}
            longitude={job.customer.longitude}
            navigateLabel="Navigate to Customer"
          />
        </View>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.footer}>
        {busy ? (
          <ActivityIndicator size="large" color={colors.brand} />
        ) : phase === 'to_kitchen' ? (
          <SlideToConfirm
            label="Slide to Confirm Pickup"
            onConfirm={() => void handleConfirmPickup()}
          />
        ) : (
          <SlideToConfirm
            label="Slide to Confirm Delivery"
            onConfirm={() => void handleConfirmDelivery()}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: 56,
    paddingHorizontal: 20,
  },
  header: {
    marginBottom: 18,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.brand,
  },
  title: {
    marginTop: 6,
    fontSize: 26,
    fontWeight: '800',
    color: colors.slate,
  },
  meta: {
    marginTop: 6,
    fontSize: 14,
    color: colors.slateMuted,
  },
  cards: {
    gap: 12,
  },
  dropoffHighlight: {
    borderRadius: 22,
    borderWidth: 2,
    borderColor: colors.brand,
    padding: 2,
  },
  error: {
    marginTop: 12,
    color: colors.danger,
    fontWeight: '600',
  },
  footer: {
    marginTop: 'auto',
    paddingBottom: 28,
  },
});
