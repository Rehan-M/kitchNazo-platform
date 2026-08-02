'use client';

import { useAuth, useUser } from '@clerk/nextjs';
import { useCallback, useEffect } from 'react';
import { getKitchenId } from '@/lib/kitchen-auth';
import { fetchKitchenOrders, mapOrderToKitchenCard } from '@/lib/orders-api';
import { useDashboardStore } from '@/store/use-dashboard-store';

const POLL_INTERVAL_MS = 8000;

export function useOrderPolling() {
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const { user } = useUser();
  const setOrders = useDashboardStore((state) => state.setOrders);
  const setOrdersError = useDashboardStore((state) => state.setOrdersError);
  const setOrdersLoading = useDashboardStore((state) => state.setOrdersLoading);

  const refreshOrders = useCallback(async () => {
    if (!isLoaded || !isSignedIn) {
      return;
    }

    const kitchenId = getKitchenId(user ?? null);

    if (!kitchenId) {
      setOrdersError('No kitchen is linked to this account.');
      return;
    }

    try {
      setOrdersLoading(true);
      const orders = await fetchKitchenOrders(kitchenId, () => getToken());
      setOrders(orders.map(mapOrderToKitchenCard));
      setOrdersError(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setOrdersError(message);
    } finally {
      setOrdersLoading(false);
    }
  }, [
    getToken,
    isLoaded,
    isSignedIn,
    setOrders,
    setOrdersError,
    setOrdersLoading,
    user,
  ]);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      return;
    }

    void refreshOrders();
    const intervalId = window.setInterval(() => {
      void refreshOrders();
    }, POLL_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isLoaded, isSignedIn, user?.id, refreshOrders]);

  return { refreshOrders };
}
