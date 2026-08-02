import Constants from 'expo-constants';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

type AppExtra = {
  stripePublishableKey?: string;
  clerkPublishableKey?: string;
  apiUrl?: string;
};

const extra = Constants.expoConfig?.extra as AppExtra | undefined;

export const STRIPE_PUBLISHABLE_KEY =
  extra?.stripePublishableKey ??
  process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY ??
  '';

export const CLERK_PUBLISHABLE_KEY =
  extra?.clerkPublishableKey ??
  process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ??
  '';

function getMetroHost(): string | null {
  const hostUri =
    Constants.expoGoConfig?.debuggerHost ?? Constants.expoConfig?.hostUri;

  if (!hostUri) {
    return null;
  }

  return hostUri.split(':')[0] || null;
}

function isAndroidEmulator(): boolean {
  return Platform.OS === 'android' && !Device.isDevice;
}

function normalizeBaseUrl(url: string): string {
  return url.trim().replace(/\/$/, '').replace(/\/api$/, '');
}

function resolveApiBaseUrl(): string {
  const envUrl = normalizeBaseUrl(
    extra?.apiUrl?.trim() || process.env.EXPO_PUBLIC_API_URL?.trim() || '',
  );
  const metroHost = getMetroHost();

  if (__DEV__) {
    // Prefer Metro's host IP — the same route Expo uses to reach your PC.
    // More reliable than 10.0.2.2 on many Windows/Hyper-V emulator setups.
    if (metroHost && metroHost !== 'localhost' && metroHost !== '127.0.0.1') {
      return `http://${metroHost}:3000`;
    }

    if (isAndroidEmulator()) {
      return 'http://10.0.2.2:3000';
    }

    if (envUrl) {
      return envUrl;
    }

    if (Platform.OS === 'android') {
      return 'http://10.0.2.2:3000';
    }

    return 'http://localhost:3000';
  }

  return envUrl || 'http://localhost:3000';
}

export const API_BASE_URL = resolveApiBaseUrl();
export const API_URL = `${API_BASE_URL}/api`;

export const GOOGLE_MAPS_API_KEY =
  process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() ||
  (
    Constants.expoConfig?.android?.config?.googleMaps?.apiKey as
      | string
      | undefined
  )?.trim() ||
  '';

if (__DEV__) {
  console.log(
    '[config] API_BASE_URL:',
    API_BASE_URL,
    isAndroidEmulator() ? '(android emulator)' : '',
    getMetroHost() ? `(metro host: ${getMetroHost()})` : '',
  );
}
