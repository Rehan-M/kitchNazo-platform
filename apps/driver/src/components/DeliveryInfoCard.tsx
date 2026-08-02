import { colors } from '@/theme/colors';
import { Linking, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type Props = {
  title: string;
  subtitle: string;
  address: string;
  latitude: number;
  longitude: number;
  navigateLabel: string;
};

export function DeliveryInfoCard({
  title,
  subtitle,
  address,
  latitude,
  longitude,
  navigateLabel,
}: Props) {
  const openNativeMaps = async () => {
    const label = encodeURIComponent(subtitle);
    const url =
      Platform.OS === 'ios'
        ? `http://maps.apple.com/?daddr=${latitude},${longitude}&q=${label}`
        : `google.navigation:q=${latitude},${longitude}`;

    const webFallback = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;

    try {
      const canOpen = await Linking.canOpenURL(url);
      await Linking.openURL(canOpen ? url : webFallback);
    } catch {
      await Linking.openURL(webFallback);
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      <Text style={styles.address}>{address}</Text>
      <TouchableOpacity
        style={styles.navBtn}
        activeOpacity={0.85}
        onPress={() => void openNativeMaps()}>
        <Text style={styles.navText}>{navigateLabel}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 4,
  },
  title: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    color: colors.brand,
  },
  subtitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.slate,
  },
  address: {
    fontSize: 14,
    color: colors.slateMuted,
    lineHeight: 20,
    marginBottom: 8,
  },
  navBtn: {
    alignSelf: 'flex-start',
    backgroundColor: colors.brandSoft,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  navText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.brand,
  },
});
