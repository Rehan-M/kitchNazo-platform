import * as Location from 'expo-location';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform, type AppStateStatus } from 'react-native';

export type DriverCoords = {
  latitude: number;
  longitude: number;
};

const HAMILTON_FALLBACK: DriverCoords = {
  latitude: 43.2557,
  longitude: -79.8711,
};

const FIX_TIMEOUT_MS = 8000;
const RETRY_EVERY_MS = 3000;

/** Optional emulator override: EXPO_PUBLIC_DRIVER_GPS=43.3401,-79.8710 */
function readSimulatedGps(): DriverCoords | null {
  const raw = process.env.EXPO_PUBLIC_DRIVER_GPS?.trim();
  if (!raw) return null;
  const [latRaw, lngRaw] = raw.split(',').map((part) => part.trim());
  const latitude = Number.parseFloat(latRaw);
  const longitude = Number.parseFloat(lngRaw);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  return { latitude, longitude };
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`Location timed out after ${ms}ms`)),
      ms,
    );
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

function toCoords(position: Location.LocationObject): DriverCoords {
  return {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
  };
}

export function useDriverLocation() {
  const simulated = readSimulatedGps();
  const [coords, setCoords] = useState<DriverCoords | null>(
    simulated ?? HAMILTON_FALLBACK,
  );
  const [error, setError] = useState<string | null>(
    simulated
      ? null
      : 'Looking for GPS… After Set Location in Extended Controls, tap Retry GPS.',
  );
  const [loading, setLoading] = useState(!simulated);
  const [hasFix, setHasFix] = useState(Boolean(simulated));

  const cancelledRef = useRef(false);
  const hasFixRef = useRef(Boolean(simulated));
  const subscriptionRef = useRef<Location.LocationSubscription | null>(null);

  const applyFix = useCallback((position: Location.LocationObject) => {
    if (cancelledRef.current) return;
    hasFixRef.current = true;
    setHasFix(true);
    setCoords(toCoords(position));
    setError(null);
    setLoading(false);
  }, []);

  const applySimulated = useCallback(() => {
    const point = readSimulatedGps();
    if (!point) return false;
    hasFixRef.current = true;
    setHasFix(true);
    setCoords(point);
    setError(null);
    setLoading(false);
    return true;
  }, []);

  const readOnce = useCallback(async (): Promise<boolean> => {
    if (applySimulated()) return true;

    try {
      const lastKnown = await Location.getLastKnownPositionAsync();
      if (lastKnown) {
        applyFix(lastKnown);
        return true;
      }
    } catch {
      // continue
    }

    try {
      const current = await withTimeout(
        Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Low,
        }),
        FIX_TIMEOUT_MS,
      );
      applyFix(current);
      return true;
    } catch {
      return false;
    }
  }, [applyFix, applySimulated]);

  const startWatching = useCallback(async () => {
    if (readSimulatedGps()) return;

    try {
      subscriptionRef.current?.remove();
    } catch {
      // ignore
    }
    subscriptionRef.current = null;

    try {
      subscriptionRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 2000,
          distanceInterval: 0,
        },
        (position) => {
          applyFix(position);
        },
      );
    } catch {
      // Polling still covers retries.
    }
  }, [applyFix]);

  const refresh = useCallback(async () => {
    if (cancelledRef.current) return;

    if (applySimulated()) {
      return;
    }

    try {
      if (Platform.OS === 'android') {
        try {
          await Location.enableNetworkProviderAsync();
        } catch {
          // optional on emulator
        }
      }

      const servicesOn = await Location.hasServicesEnabledAsync();
      if (!servicesOn) {
        setError(
          'Location services are off. Emulator: enable GPS in Extended Controls → Location.',
        );
        setLoading(false);
        return;
      }

      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        setError('Location permission denied — showing Hamilton default.');
        setLoading(false);
        return;
      }

      const ok = await readOnce();
      await startWatching();

      if (!ok && !hasFixRef.current && !cancelledRef.current) {
        setError(
          'No GPS fix yet — showing Hamilton. After Set Location, tap Retry GPS (or set EXPO_PUBLIC_DRIVER_GPS in .env).',
        );
        setLoading(false);
      }
    } catch {
      if (!cancelledRef.current) {
        setError(
          'Unable to read GPS — showing Hamilton. Tap Retry GPS, or set EXPO_PUBLIC_DRIVER_GPS=lat,lng in .env.',
        );
        setLoading(false);
      }
    }
  }, [applySimulated, readOnce, startWatching]);

  useEffect(() => {
    cancelledRef.current = false;
    void refresh();

    const retryId = setInterval(() => {
      if (cancelledRef.current || hasFixRef.current) return;
      void readOnce();
    }, RETRY_EVERY_MS);

    const onAppState = (state: AppStateStatus) => {
      if (state === 'active') {
        void refresh();
      }
    };
    const appSub = AppState.addEventListener('change', onAppState);

    return () => {
      cancelledRef.current = true;
      clearInterval(retryId);
      appSub.remove();
      try {
        subscriptionRef.current?.remove();
      } catch {
        // ignore
      }
      subscriptionRef.current = null;
    };
  }, [readOnce, refresh]);

  return {
    coords,
    error,
    loading,
    hasFix,
    refresh,
  };
}
