'use client';

import { OrderCard } from '@/components/order-card';
import { useOrderPolling } from '@/hooks/use-order-polling';
import { ORDER_STATUSES, useDashboardStore } from '@/store/use-dashboard-store';
import { useMemo } from 'react';

export function OrdersPageClient() {
  useOrderPolling();

  const orders = useDashboardStore((state) => state.orders);
  const ordersLoading = useDashboardStore((state) => state.ordersLoading);
  const ordersError = useDashboardStore((state) => state.ordersError);

  const sortedOrders = useMemo(
    () =>
      [...orders].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [orders],
  );

  const statusCounts = useMemo(() => {
    return ORDER_STATUSES.reduce<Record<string, number>>((counts, status) => {
      counts[status] = orders.filter((order) => order.status === status).length;
      return counts;
    }, {});
  }, [orders]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">
          Order Queue
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Monitor incoming orders and update fulfillment status in real time.
          {ordersLoading ? ' Refreshing…' : ''}
        </p>
        {ordersError ? (
          <p className="mt-2 text-sm font-medium text-red-600">{ordersError}</p>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {ORDER_STATUSES.map((status) => (
          <div
            key={status}
            className="rounded-xl border border-neutral-200 bg-white px-5 py-4 shadow-sm"
          >
            <p className="text-3xl font-extrabold text-neutral-900">
              {statusCounts[status] ?? 0}
            </p>
            <p className="mt-1 text-xs font-bold uppercase tracking-wide text-neutral-500">
              {status}
            </p>
          </div>
        ))}
      </div>

      {sortedOrders.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-12 text-center">
          <p className="text-lg font-bold text-neutral-900">No active orders</p>
          <p className="mt-2 text-sm text-neutral-500">
            New customer orders will appear here automatically every few seconds.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2 2xl:grid-cols-3">
          {sortedOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}
