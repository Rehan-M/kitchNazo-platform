import { useCartStore } from '@/store/useCartStore';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type CartButtonProps = {
  variant?: 'icon' | 'pill';
};

export function CartButton({ variant = 'icon' }: CartButtonProps) {
  const router = useRouter();
  const itemCount = useCartStore((state) =>
    state.items.reduce((count, item) => count + item.quantity, 0),
  );

  const handlePress = () => {
    router.push('/cart');
  };

  if (variant === 'pill') {
    return (
      <TouchableOpacity
        style={styles.pill}
        activeOpacity={0.85}
        onPress={handlePress}>
        <Ionicons name="cart" size={18} color="#1A1A1A" />
        <Text style={styles.pillText}>{itemCount} items</Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={styles.iconButton}
      activeOpacity={0.85}
      onPress={handlePress}
      accessibilityLabel="Open cart">
      <Ionicons name="cart-outline" size={24} color="#E85D04" />
      {itemCount > 0 ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {itemCount > 99 ? '99+' : itemCount}
          </Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FFF1E8',
    borderWidth: 1,
    borderColor: '#F0E6DE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#E85D04',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
    borderWidth: 2,
    borderColor: '#FFF9F5',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F0E6DE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  pillText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1A1A',
  },
});
