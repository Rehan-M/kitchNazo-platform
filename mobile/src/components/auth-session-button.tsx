import { useAuth } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

type AuthSessionButtonProps = {
  style?: StyleProp<ViewStyle>;
  variant?: 'header' | 'text';
};

function getButtonStyle(
  variant: 'header' | 'text',
  style?: StyleProp<ViewStyle>,
) {
  const base = variant === 'header' ? styles.headerButton : styles.textButton;
  return style ? StyleSheet.flatten([base, style]) : base;
}

export function AuthSessionButton({
  style,
  variant = 'header',
}: AuthSessionButtonProps) {
  const { isSignedIn, isLoaded, signOut } = useAuth();
  const router = useRouter();

  if (!isLoaded) {
    return null;
  }

  const buttonStyle = getButtonStyle(variant, style);
  const labelStyle =
    variant === 'header' ? styles.headerButtonText : styles.textButtonText;

  if (isSignedIn) {
    return (
      <TouchableOpacity
        style={buttonStyle}
        activeOpacity={0.85}
        onPress={async () => {
          await signOut();
          router.replace('/(auth)/sign-in');
        }}>
        <Text style={labelStyle}>Sign Out</Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={buttonStyle}
      activeOpacity={0.85}
      onPress={() => router.push('/(auth)/sign-in')}>
      <Text style={labelStyle}>Sign In</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  headerButton: {
    backgroundColor: '#FFF1E8',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F0E6DE',
    height: 44,
    justifyContent: 'center',
  },
  headerButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#E85D04',
  },
  textButton: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  textButtonText: {
    color: '#8A8A8A',
    fontSize: 15,
    fontWeight: '600',
  },
});
