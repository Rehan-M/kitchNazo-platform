'use client';

import {
  type KitchenOrder,
  type OrderStatus,
  useDashboardStore,
} from '@/store/use-dashboard-store';
import { useAuth } from '@clerk/nextjs';
import {
  dispatchKitchenOrder,
  updateKitchenOrderStatus,
} from '@/lib/orders-api';
import { getFulfillmentLabel } from '@/types/order';
import { Clock, Info } from 'lucide-react';
import { useState } from 'react';

type OrderCardProps = {
  order: KitchenOrder;
};

function formatPrice(amount: number) {
  return `$${amount.toFixed(2)}`;
}

function formatRelativeTime(isoDate: string) {
  const minutes = Math.max(
    1,
    Math.round((Date.now() - new Date(isoDate).getTime()) / 60000),
  );
  return minutes < 60 ? `${minutes}m ago` : `${Math.round(minutes / 60)}h ago`;
}

function statusBadgeClass(status: OrderStatus) {
  switch (status) {
    case 'New':
      return 'bg-amber-100 text-amber-900 border-amber-200';
    case 'Preparing':
      return 'bg-sky-100 text-sky-900 border-sky-200';
    case 'Ready':
      return 'bg-emerald-100 text-emerald-900 border-emerald-200';
  }
}

function fulfillmentBadgeClass(type: KitchenOrder['fulfillmentType']) {
  return type === 'pickup'
    ? 'bg-violet-100 text-violet-900 border-violet-200'
    : 'bg-orange-50 text-orange-900 border-orange-200';
}

export function OrderCard({ order }: OrderCardProps) {
  const { getToken } = useAuth();
  const updateOrderStatusLocal = useDashboardStore(
    (state) => state.updateOrderStatusLocal,
  );
  const [dispatching, setDispatching] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const isPickup = order.fulfillmentType === 'pickup';
  const canDispatch =
    !isPickup && (order.status === 'Preparing' || order.status === 'Ready');

  const itemsByParticipant = (() => {
    if (!order.isGroupOrder) {
      return null;
    }

    const map = new Map<
      string,
      { name: string; quantity: number; price: number }[]
    >();

    for (const item of order.items) {
      const key = item.participantName?.trim() || 'Guest';
      const existing = map.get(key);
      if (existing) {
        existing.push(item);
      } else {
        map.set(key, [item]);
      }
    }

    return Array.from(map.entries());
  })();

  const actionStatuses: { label: string; status: OrderStatus }[] = [
    { label: 'Accept', status: 'Preparing' },
    { label: 'Preparing', status: 'Preparing' },
    ...(isPickup
      ? [{ label: 'Ready for Pickup', status: 'Ready' as const }]
      : []),
  ];

  const handleStatusChange = async (status: OrderStatus) => {
    setActionError(null);
    updateOrderStatusLocal(order.id, status);

    try {
      await updateKitchenOrderStatus(order.id, status, () => getToken());
    } catch (error) {
      console.error('[order-card] Failed to update status:', error);
      setActionError(
        error instanceof Error ? error.message : 'Failed to update status.',
      );
    }
  };

  const handleMarkReadyAndFindDriver = async () => {
    if (dispatching) return;
    setDispatching(true);
    setActionError(null);
    updateOrderStatusLocal(order.id, 'Ready');

    try {
      await dispatchKitchenOrder(order.id, () => getToken());
    } catch (error) {
      console.error('[order-card] Dispatch failed:', error);
      setActionError(
        error instanceof Error
          ? error.message
          : 'Could not find a driver. Try again.',
      );
    } finally {
      setDispatching(false);
    }
  };

  return (
    <article className="flex flex-col rounded-xl border border-neutral-200 bg-white shadow-sm">
      <div className="flex items-start justify-between gap-3 border-b border-neutral-100 px-5 py-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-bold uppercase tracking-wide text-[#E85D04]">
              {order.id.slice(0, 8).toUpperCase()}
            </p>
            {order.isGroupOrder ? (
              <span className="rounded-md bg-[#E85D04] px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-white">
                Group Order
              </span>
            ) : null}
          </div>
          <h3 className="mt-1 text-lg font-bold text-neutral-900">
            {order.customerName}
          </h3>
          <p className="mt-1 text-xs text-neutral-500">
            {isPickup ? 'Pickup at' : 'Deliver to'}: {order.deliveryAddress}
          </p>
          {order.isGroupOrder && order.groupOrderCode ? (
            <p className="mt-1 text-xs font-semibold text-neutral-500">
              Code {order.groupOrderCode}
            </p>
          ) : null}
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500">
            <Clock className="h-3.5 w-3.5" />
            {formatRelativeTime(order.createdAt)}
          </span>
          <span
            className={`rounded-md border px-2.5 py-1 text-[11px] font-bold uppercase ${fulfillmentBadgeClass(order.fulfillmentType)}`}
          >
            {getFulfillmentLabel(order.fulfillmentType)}
          </span>
          <span
            className={`rounded-md border px-2.5 py-1 text-[11px] font-bold uppercase ${statusBadgeClass(order.status)}`}
          >
            {order.status}
          </span>
        </div>
      </div>

      {order.isGroupOrder && itemsByParticipant ? (
        <div className="space-y-4 px-5 py-4">
          <p className="rounded-lg border border-orange-100 bg-orange-50 px-3 py-2 text-xs font-medium text-orange-900">
            Please package these items in separate bags per person.
          </p>
          {itemsByParticipant.map(([participantName, participantItems]) => (
            <div key={participantName}>
              <h4 className="mb-2 text-xs font-extrabold uppercase tracking-wide text-[#E85D04]">
                {participantName}
              </h4>
              <ul className="space-y-2">
                {participantItems.map((item, index) => (
                  <li
                    key={`${order.id}-${participantName}-${index}`}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="font-semibold text-neutral-800">
                      <span className="mr-2 font-bold text-[#E85D04]">
                        {item.quantity}x
                      </span>
                      {item.name}
                    </span>
                    <span className="shrink-0 font-semibold text-emerald-700">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <ul className="space-y-2 px-5 py-4">
          {order.items.map((item, index) => (
            <li
              key={`${order.id}-${index}`}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <span className="font-semibold text-neutral-800">
                <span className="mr-2 font-bold text-[#E85D04]">
                  {item.quantity}x
                </span>
                {item.name}
              </span>
              <span className="shrink-0 font-semibold text-emerald-700">
                {formatPrice(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="space-y-2 border-t border-neutral-100 px-5 py-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-neutral-600">Subtotal</span>
          <span className="font-semibold text-neutral-800">
            {formatPrice(order.subtotal)}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span
            className="inline-flex items-center gap-1 text-neutral-400"
            title="Platform service fee — goes to Kitchenazo, not the kitchen"
          >
            Service Fee (10%)
            <Info className="h-3.5 w-3.5" aria-hidden />
            <span className="sr-only">
              Platform service fee paid to Kitchenazo, not retained by the
              kitchen
            </span>
          </span>
          <span className="font-medium text-neutral-400">
            {formatPrice(order.serviceFee)}
          </span>
        </div>
        <div className="flex items-center justify-between border-t border-dashed border-neutral-200 pt-2">
          <span className="text-xs font-bold uppercase tracking-wide text-neutral-500">
            Total
          </span>
          <span className="text-xl font-extrabold text-neutral-900">
            {formatPrice(order.total)}
          </span>
        </div>
      </div>

      <div
        className={`grid grid-cols-1 gap-2 border-t border-neutral-100 p-4 ${
          isPickup ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
        }`}
      >
        {actionStatuses.map(({ label, status }) => {
          const isActive = order.status === status;

          return (
            <button
              key={label}
              type="button"
              onClick={() => void handleStatusChange(status)}
              className={`rounded-lg px-3 py-2.5 text-xs font-bold uppercase tracking-wide transition-colors ${
                isActive
                  ? 'bg-[#E85D04] text-white'
                  : 'border border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-[#E85D04] hover:text-[#E85D04]'
              }`}
            >
              {label}
            </button>
          );
        })}

        {canDispatch ? (
          <button
            type="button"
            disabled={dispatching}
            onClick={() => void handleMarkReadyAndFindDriver()}
            className={`rounded-lg px-3 py-2.5 text-xs font-bold uppercase tracking-wide transition-colors sm:col-span-2 ${
              order.status === 'Ready'
                ? 'bg-[#E85D04] text-white'
                : 'border border-[#E85D04] bg-[#E85D04] text-white hover:bg-[#d45303] disabled:opacity-60'
            }`}
          >
            {dispatching ? 'Finding driver…' : 'Mark Ready & Find Driver'}
          </button>
        ) : null}
      </div>

      {actionError ? (
        <p className="border-t border-red-100 bg-red-50 px-5 py-3 text-xs font-medium text-red-700">
          {actionError}
        </p>
      ) : null}
    </article>
  );
}
