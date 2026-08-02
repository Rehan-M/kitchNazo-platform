import { colors } from '@/theme/colors';
import { StyleSheet, View } from 'react-native';

type Props = {
  isOpen: boolean;
};

/** Green = open kitchen, red = closed — matches storefront map language. */
export function KitchenMapMarker({ isOpen }: Props) {
  return (
    <View style={styles.wrapper}>
      <View style={[styles.glow, isOpen ? styles.glowOpen : styles.glowClosed]} />
      <View style={[styles.dot, isOpen ? styles.dotOpen : styles.dotClosed]} />
    </View>
  );
}

export function DriverLocationMarker() {
  return (
    <View style={styles.driverWrapper}>
      <View style={styles.driverGlow} />
      <View style={styles.driverDot} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    opacity: 0.45,
  },
  glowOpen: {
    backgroundColor: colors.open,
  },
  glowClosed: {
    backgroundColor: colors.closed,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.white,
  },
  dotOpen: {
    backgroundColor: colors.open,
  },
  dotClosed: {
    backgroundColor: colors.closed,
  },
  driverWrapper: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverGlow: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.driverBlueGlow,
  },
  driverDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.driverBlue,
    borderWidth: 3,
    borderColor: colors.white,
  },
});
