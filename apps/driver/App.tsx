import 'react-native-gesture-handler';

import { RootNavigator } from '@/navigation/RootNavigator';
import { tokenCache } from '@/lib/tokenCache';
import { colors } from '@/theme/colors';
import { ClerkProvider } from '@clerk/clerk-expo';
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

/**
 * Driver app entry — Clerk session gates Auth stack vs Main stack.
 */
export default function App() {
  if (!publishableKey) {
    return (
      <SafeAreaProvider>
        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            backgroundColor: colors.background,
          }}>
          <Text
            style={{
              color: colors.slate,
              fontWeight: '700',
              textAlign: 'center',
              fontSize: 16,
            }}>
            Missing EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY in apps/driver/.env
          </Text>
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </SafeAreaProvider>
    </ClerkProvider>
  );
}
