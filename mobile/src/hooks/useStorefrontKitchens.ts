import type { Kitchen } from '@/constants/kitchen-catalog';
import { fetchAllKitchenImages } from '@/lib/kitchen-images-api';
import {
  fetchBackendKitchens,
  mergeStorefrontKitchens,
} from '@/lib/public-kitchen-api';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

/** Slower than before — avoids stacking requests when the API is slow. */
const POLL_INTERVAL_MS = 20_000;
const STOREFRONT_FETCH_TIMEOUT_MS = 8_000;

function kitchensChanged(previous: Kitchen[], next: Kitchen[]): boolean {
  if (previous.length !== next.length) return true;

  const previousMap = new Map(previous.map((kitchen) => [kitchen.id, kitchen]));

  for (const kitchen of next) {
    const existing = previousMap.get(kitchen.id);
    if (!existing) return true;
    if (existing.isOpen !== kitchen.isOpen) return true;
    if (existing.name !== kitchen.name) return true;
    if (existing.location.latitude !== kitchen.location.latitude) return true;
    if (existing.location.longitude !== kitchen.location.longitude) return true;
  }

  return false;
}

export function useStorefrontKitchens(catalog: Kitchen[]) {
  const [kitchens, setKitchens] = useState<Kitchen[]>(catalog);
  const [isLoading, setIsLoading] = useState(true);
  const isActiveRef = useRef(true);
  const inFlightRef = useRef(false);

  const refresh = useCallback(
    async (options?: { silent?: boolean }) => {
      // Never stack polls — overlapping 30s timeouts freeze the JS thread (ANR).
      if (inFlightRef.current) {
        return;
      }

      inFlightRef.current = true;

      try {
        const [apiKitchens, imageProfiles] = await Promise.all([
          fetchBackendKitchens(STOREFRONT_FETCH_TIMEOUT_MS),
          fetchAllKitchenImages(STOREFRONT_FETCH_TIMEOUT_MS),
        ]);

        if (!isActiveRef.current) return;

        const merged = mergeStorefrontKitchens(
          catalog,
          apiKitchens,
          imageProfiles,
        );
        setKitchens((previous) =>
          kitchensChanged(previous, merged) ? merged : previous,
        );
      } catch {
        if (!isActiveRef.current) return;
        // Keep last good catalog on failure — don't thrash state.
        setKitchens((previous) => (previous.length > 0 ? previous : catalog));
      } finally {
        inFlightRef.current = false;
        if (isActiveRef.current && !options?.silent) {
          setIsLoading(false);
        }
      }
    },
    [catalog],
  );

  useFocusEffect(
    useCallback(() => {
      isActiveRef.current = true;

      let intervalId: ReturnType<typeof setInterval> | null = null;

      const startPolling = () => {
        if (intervalId) return;
        void refresh();
        intervalId = setInterval(() => {
          void refresh({ silent: true });
        }, POLL_INTERVAL_MS);
      };

      const stopPolling = () => {
        if (intervalId) {
          clearInterval(intervalId);
          intervalId = null;
        }
      };

      const handleAppStateChange = (state: AppStateStatus) => {
        if (state === 'active') {
          startPolling();
          return;
        }

        stopPolling();
      };

      startPolling();
      const appStateSubscription = AppState.addEventListener(
        'change',
        handleAppStateChange,
      );

      return () => {
        isActiveRef.current = false;
        stopPolling();
        appStateSubscription.remove();
      };
    }, [refresh]),
  );

  return { kitchens, isLoading, refresh };
}
