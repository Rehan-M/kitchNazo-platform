import { colors } from '@/theme/colors';
import type { DeliveryJob } from '@/types/order';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

type Props = {
  job: DeliveryJob | null;
  visible: boolean;
  accepting?: boolean;
  onAccept: () => void;
  onDecline: () => void;
};

export function NewDeliveryOverlay({
  job,
  visible,
  accepting = false,
  onAccept,
  onDecline,
}: Props) {
  if (!job) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.eyebrow}>New Delivery Available!</Text>
          <Text style={styles.orderId}>
            Order {job.id.slice(0, 8).toUpperCase()}
          </Text>
          <Text style={styles.title}>{job.kitchen.name}</Text>
          <Text style={styles.meta}>{job.itemsSummary}</Text>

          <View style={styles.row}>
            <Text style={styles.label}>Pickup</Text>
            <Text style={styles.value}>{job.kitchen.address}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Drop-off</Text>
            <Text style={styles.value}>{job.customer.address}</Text>
          </View>
          {typeof job.orderTotal === 'number' ? (
            <View style={styles.row}>
              <Text style={styles.label}>Order total</Text>
              <Text style={styles.value}>${job.orderTotal.toFixed(2)}</Text>
            </View>
          ) : null}
          <View style={styles.row}>
            <Text style={styles.label}>Est. payout</Text>
            <Text style={styles.payout}>${job.payoutEstimate.toFixed(2)}</Text>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.declineBtn, accepting && styles.btnDisabled]}
              activeOpacity={0.85}
              disabled={accepting}
              onPress={onDecline}
              accessibilityRole="button"
              accessibilityLabel="Decline delivery job">
              <Text style={styles.declineText}>Decline</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.acceptBtn, accepting && styles.btnDisabled]}
              activeOpacity={0.85}
              disabled={accepting}
              onPress={onAccept}
              accessibilityRole="button"
              accessibilityLabel="Accept delivery job">
              <Text style={styles.acceptText}>
                {accepting ? 'Accepting…' : 'Accept'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(26,26,26,0.55)',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 22,
    gap: 10,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.brand,
  },
  orderId: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.slateSoft,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.slate,
  },
  meta: {
    fontSize: 14,
    color: colors.slateMuted,
    marginBottom: 6,
  },
  row: {
    gap: 2,
    marginTop: 4,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    color: colors.slateSoft,
  },
  value: {
    fontSize: 15,
    color: colors.slate,
    fontWeight: '600',
  },
  payout: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.brand,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  declineBtn: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  declineText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.slateMuted,
  },
  acceptBtn: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: colors.brand,
  },
  acceptText: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.white,
  },
  btnDisabled: {
    opacity: 0.55,
  },
});
