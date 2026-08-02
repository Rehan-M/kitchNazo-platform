import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * Resolve Nest API origin for the driver app.
 *
 * On Android emulators, prefer Metro's host IP (same path as Expo bundler).
 * Avoid relying on 127.0.0.1 unless `adb reverse tcp:3000 tcp:3000` is active.
 */
function getMetroHost(): string | null {
  const hostUri =
    Constants.expoGoConfig?.debuggerHost ??
    Constants.expoConfig?.hostUri ??
    null;

  if (!hostUri) return null;
  return hostUri.split(':')[0] || null;
}

function normalizeOrigin(url: string): string {
  return url.trim().replace(/\/$/, '').replace(/\/api$/i, '');
}

function isLoopbackOrigin(url: string): boolean {
  return (
    /:\/\/(127\.0\.0\.1|localhost)(:|\/|$)/i.test(url) ||
    url.includes('10.0.2.2')
  );
}

function resolveApiOrigin(): string {
  const envUrl = normalizeOrigin(process.env.EXPO_PUBLIC_API_URL?.trim() || '');
  const metroHost = getMetroHost();

  // Metro LAN host is the most reliable path on Windows Android emulators.
  if (metroHost && metroHost !== 'localhost' && metroHost !== '127.0.0.1') {
    return `http://${metroHost}:3000`;
  }

  // Explicit non-loopback env (e.g. physical device / custom LAN).
  if (envUrl && !isLoopbackOrigin(envUrl)) {
    return envUrl;
  }

  // Loopback only works with `adb reverse tcp:3000 tcp:3000`.
  if (envUrl) {
    return envUrl;
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3000';
  }

  return 'http://localhost:3000';
}

const API_ORIGIN_RESOLVED = resolveApiOrigin();

/** Host origin (no `/api`) — used for Socket.IO. */
export const API_ORIGIN = API_ORIGIN_RESOLVED;

/** HTTP API root including Nest global prefix. */
export const API_BASE_URL = `${API_ORIGIN}/api`;

/** Mock services ON by default. Set EXPO_PUBLIC_DRIVER_USE_MOCKS=false to hit the API. */
export const USE_MOCK_SERVICES =
  process.env.EXPO_PUBLIC_DRIVER_USE_MOCKS !== 'false';

if (__DEV__) {
  console.log(
    '[driver api] API_ORIGIN:',
    API_ORIGIN,
    'metro:',
    getMetroHost() ?? 'n/a',
    'mocks:',
    USE_MOCK_SERVICES,
  );
}
