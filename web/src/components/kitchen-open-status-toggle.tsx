'use client';

import {
  fetchKitchenOpenStatus,
  updateKitchenOpenStatus,
} from '@/lib/kitchen-operations-api';
import { useAuth } from '@clerk/nextjs';
import { useCallback, useEffect, useState } from 'react';

type KitchenOpenStatusToggleProps = {
  kitchenId: string;
  variant?: 'compact' | 'hero';
};

export function KitchenOpenStatusToggle({
  kitchenId,
  variant = 'compact',
}: KitchenOpenStatusToggleProps) {
  const { getToken } = useAuth();
  const [isOpen, setIsOpen] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStatus = useCallback(async () => {
    try {
      setError(null);
      const status = await fetchKitchenOpenStatus(kitchenId, () => getToken());
      setIsOpen(status.isOpen);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load kitchen status');
    } finally {
      setLoading(false);
    }
  }, [getToken, kitchenId]);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const handleToggle = async () => {
    if (isOpen === null || updating) return;

    const nextOpen = !isOpen;
    setUpdating(true);
    setError(null);

    try {
      const status = await updateKitchenOpenStatus(kitchenId, nextOpen, () => getToken());
      setIsOpen(status.isOpen);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update kitchen status');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-500">
        Loading kitchen status…
      </div>
    );
  }

  if (isOpen === null) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {error ?? 'Unable to load kitchen status'}
      </div>
    );
  }

  if (variant === 'hero') {
    return (
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span
              className={`mt-1 h-4 w-4 shrink-0 rounded-full shadow-[0_0_12px_currentColor] ${
                isOpen ? 'bg-emerald-500 text-emerald-500' : 'bg-red-500 text-red-500'
              }`}
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                Kitchen Status
              </p>
              <p className="mt-1 text-xl font-extrabold text-neutral-900">
                {isOpen ? 'Open for orders' : 'Closed to customers'}
              </p>
              <p className="mt-1 text-sm text-neutral-600">
                {isOpen
                  ? 'Customers see a green dot on the map and can browse your menu.'
                  : 'Customers see a red dot and know you are temporarily closed.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleToggle()}
            disabled={updating}
            className={`min-w-[160px] rounded-xl px-5 py-3 text-sm font-bold uppercase tracking-wide text-white transition-opacity disabled:opacity-60 ${
              isOpen ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {updating ? 'Updating…' : isOpen ? 'Close Kitchen' : 'Open Kitchen'}
          </button>
        </div>

        {error ? <p className="mt-3 text-sm font-medium text-red-600">{error}</p> : null}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2">
        <span
          className={`h-3 w-3 rounded-full shadow-[0_0_10px_currentColor] ${
            isOpen ? 'bg-emerald-500 text-emerald-500' : 'bg-red-500 text-red-500'
          }`}
        />
        <span className="text-sm font-bold text-neutral-800">
          {isOpen ? 'Open' : 'Closed'}
        </span>
      </div>

      <button
        type="button"
        onClick={() => void handleToggle()}
        disabled={updating}
        className={`rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wide text-white transition-opacity disabled:opacity-60 ${
          isOpen ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'
        }`}
      >
        {updating ? 'Saving…' : isOpen ? 'Close' : 'Open'}
      </button>

      {error ? <p className="text-xs font-medium text-red-600">{error}</p> : null}
    </div>
  );
}
