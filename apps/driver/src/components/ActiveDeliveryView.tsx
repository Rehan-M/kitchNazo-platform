import { colors } from '@/theme/colors';
import type { DeliveryJob } from '@/types/order';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type Props = {
  job: DeliveryJob;
  driverName?: string;
  onComplete: () => void;
};

/**
 * Full-screen active trip summary shown instead of the live map.
 * Stub for richer navigation / slide-to-confirm flows.
 */
export function ActiveDeliveryView({ job, driverName, onComplete }: Props) {
  return (
    <View style={styles.screen}>
      <Text style={styles.eyebrow}>Active delivery</Text>
      <Text style={styles.title}>{job.kitchen.name}</Text>
      {driverName ? (
        <Text style={styles.driverLine}>Driver: {driverName}</Text>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.label}>Order</Text>
        <Text style={styles.value}>{job.id.slice(0, 8).toUpperCase()}</Text>

        <Text style={styles.label}>Items</Text>
        <Text style={styles.value}>{job.itemsSummary}</Text>

        <Text style={styles.label}>Pickup</Text>
        <Text style={styles.value}>{job.kitchen.address}</Text>

        <Text style={styles.label}>Drop-off</Text>
        <Text style={styles.value}>{job.customer.address}</Text>

        {typeof job.orderTotal === 'number' ? (
          <>
            <Text style={styles.label}>Order total</Text>
            <Text style={styles.value}>${job.orderTotal.toFixed(2)}</Text>
          </>
        ) : null}

        <Text style={styles.label}>Est. payout</Text>
        <Text style={styles.payout}>${job.payoutEstimate.toFixed(2)}</Text>
      </View>

      <Text style={styles.hint}>
        Trip controls (navigate / slide-to-confirm) can plug in here next.
      </Text>

      <TouchableOpacity
        style={styles.doneBtn}
        activeOpacity={0.85}
        onPress={onComplete}>
        <Text style={styles.doneText}>Back to map</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: 64,
    paddingHorizontal: 20,
    paddingBottom: 28,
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
    fontSize: 28,
    fontWeight: '800',
    color: colors.slate,
  },
  driverLine: {
    marginTop: 4,
    fontSize: 14,
    fontWeight: '600',
    color: colors.slateMuted,
  },
  card: {
    marginTop: 22,
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    gap: 4,
  },
  label: {
    marginTop: 10,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.slateSoft,
  },
  value: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.slate,
  },
  payout: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.brand,
  },
  hint: {
    marginTop: 16,
    fontSize: 13,
    color: colors.slateMuted,
    lineHeight: 18,
  },
  doneBtn: {
    marginTop: 'auto',
    backgroundColor: colors.brand,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  doneText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '800',
  },
});
