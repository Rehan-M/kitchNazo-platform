import { ClerkProvider, useAuth } from '@clerk/clerk-expo';
import { tokenCache } from '../lib/tokenCache';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StripeProvider } from '@stripe/stripe-react-native';
import { useEffect, useRef } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { isAuthRoute, isProtectedRoute } from '@/constants/auth-routes';
import { CLERK_PUBLISHABLE_KEY, STRIPE_PUBLISHABLE_KEY } from '@/constants/config';

function RootNavigation() {
  const { isSignedIn, isLoaded } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const lastRedirectRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    const onAuthScreen = isAuthRoute(segments);
    const onProtectedScreen = isProtectedRoute(segments);

    const targetPath = isSignedIn && onAuthScreen
      ? '/(tabs)'
      : !isSignedIn && onProtectedScreen
        ? '/(auth)/sign-in'
        : null;

    if (!targetPath) {
      lastRedirectRef.current = null;
      return;
    }

    const redirectKey = `${segments.join('/')}->${targetPath}`;
    if (lastRedirectRef.current === redirectKey) {
      return;
    }

    lastRedirectRef.current = redirectKey;
    router.replace(targetPath);
  }, [isLoaded, isSignedIn, router, segments]);

  if (!isLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#E85D04" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="kitchen/[id]" />
      <Stack.Screen name="cart" />
      <Stack.Screen name="checkout" />
      <Stack.Screen name="join-group-order" />
      <Stack.Screen name="orders" />
      <Stack.Screen name="order-tracking/[id]" />
      <Stack.Screen name="order-confirmed" options={{ gestureEnabled: false }} />
      <Stack.Screen name="driver" />
      <Stack.Screen name="help" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY} tokenCache={tokenCache}>
      <StripeProvider publishableKey={STRIPE_PUBLISHABLE_KEY}>
        <RootNavigation />
      </StripeProvider>
    </ClerkProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF9F5',
  },
});
