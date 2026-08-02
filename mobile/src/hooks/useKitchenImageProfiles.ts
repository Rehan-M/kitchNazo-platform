import type { Kitchen } from '@/constants/kitchen-catalog';
import type { KitchenImagesProfile } from '@/lib/kitchen-images-api';
import { fetchAllKitchenImages } from '@/lib/kitchen-images-api';
import { resolveKitchenImageUrl } from '@/lib/resolve-image-url';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

const POLL_INTERVAL_MS = 5000;

function profilesChanged(
  previous: KitchenImagesProfile[],
  next: KitchenImagesProfile[],
): boolean {
  if (previous.length !== next.length) return true;

  const previousMap = new Map(previous.map((profile) => [profile.kitchenId, profile]));

  for (const profile of next) {
    const existing = previousMap.get(profile.kitchenId);
    if (!existing) return true;
    if (existing.mainImageUrl !== profile.mainImageUrl) return true;
    if (existing.updatedAt !== profile.updatedAt) return true;
    if (existing.kitchenImages.length !== profile.kitchenImages.length) return true;
  }

  return false;
}

export function mergeKitchensWithImageProfiles(
  kitchens: Kitchen[],
  profiles: KitchenImagesProfile[],
): Kitchen[] {
  const profileMap = new Map(profiles.map((profile) => [profile.kitchenId, profile]));

  return kitchens.map((kitchen) => {
    const profile = profileMap.get(kitchen.id);
    if (!profile) return kitchen;

    return {
      ...kitchen,
      mainImageUrl: resolveKitchenImageUrl(profile.mainImageUrl),
      kitchenImages: profile.kitchenImages
        .map((url) => resolveKitchenImageUrl(url))
        .filter((url): url is string => Boolean(url)),
    };
  });
}

export function useKitchenImageProfiles() {
  const [profiles, setProfiles] = useState<KitchenImagesProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const isActiveRef = useRef(true);

  const refresh = useCallback(async (options?: { silent?: boolean }) => {
    try {
      const data = await fetchAllKitchenImages();

      if (!isActiveRef.current) return;

      setProfiles((previous) => (profilesChanged(previous, data) ? data : previous));
    } catch {
      // Keep the last known profiles when the API is unavailable.
    } finally {
      if (isActiveRef.current && !options?.silent) {
        setIsLoading(false);
      }
    }
  }, []);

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

  return { profiles, isLoading, refresh };
}
