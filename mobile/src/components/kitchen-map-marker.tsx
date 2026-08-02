import { StyleSheet, View } from 'react-native';

type KitchenMapMarkerProps = {
  isOpen: boolean;
};

export function KitchenMapMarker({ isOpen }: KitchenMapMarkerProps) {
  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.glow,
          isOpen ? styles.glowOpen : styles.glowClosed,
        ]}
      />
      <View
        style={[styles.dot, isOpen ? styles.dotOpen : styles.dotClosed]}
      />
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
    backgroundColor: '#2E9E44',
    shadowColor: '#2E9E44',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 8,
  },
  glowClosed: {
    backgroundColor: '#D62828',
    shadowColor: '#D62828',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 8,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  dotOpen: {
    backgroundColor: '#2E9E44',
  },
  dotClosed: {
    backgroundColor: '#D62828',
  },
});
