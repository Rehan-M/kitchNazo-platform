'use client';

import {
  cancelMyPendingRegistration,
  fetchMyRegistrationStatus,
  type RegistrationType,
} from '@/lib/registrations-api';
import { useAuth, useUser } from '@clerk/nextjs';
import { useCallback, useEffect, useState } from 'react';

type GateState = 'loading' | 'pending' | 'ready';

export function useRegistrationGate(type: RegistrationType) {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const { user } = useUser();
  const [gateState, setGateState] = useState<GateState>('loading');
  const [withdrawing, setWithdrawing] = useState(false);
  const [gateError, setGateError] = useState<string | null>(null);

  const refreshGate = useCallback(async () => {
    if (!isSignedIn) {
      setGateState('ready');
      return;
    }

    try {
      setGateError(null);
      const status = await fetchMyRegistrationStatus(() => getToken());

      if (status.hasPending && status.registration?.type === type) {
        setGateState('pending');
        return;
      }

      setGateState('ready');
    } catch (err) {
      setGateError(err instanceof Error ? err.message : 'Failed to check application status');
      setGateState('ready');
    }
  }, [getToken, isSignedIn, type]);

  useEffect(() => {
    if (!isLoaded) return;
    void refreshGate();
  }, [isLoaded, refreshGate, user?.id]);

  const withdraw = useCallback(async () => {
    setWithdrawing(true);
    setGateError(null);

    try {
      await cancelMyPendingRegistration(() => getToken());
      await user?.reload();
      setGateState('ready');
    } catch (err) {
      setGateError(err instanceof Error ? err.message : 'Failed to withdraw application');
    } finally {
      setWithdrawing(false);
    }
  }, [getToken, user]);

  return {
    gateState,
    withdrawing,
    gateError,
    withdraw,
    refreshGate,
    isLoaded,
    isSignedIn,
    user,
  };
}
