'use client';

import { fetchKitchenOrderArchive } from '@/lib/orders-api';
import type { ArchivedOrder } from '@/types/order';
import { useAuth } from '@clerk/nextjs';
import { Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

function formatPrice(amount: number) {
  return `$${Number(amount).toFixed(2)}`;
}

function formatDateTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function statusBadgeClass(status: ArchivedOrder['status']) {
  return status === 'CANCELED'
    ? 'border-red-200 bg-red-50 text-red-800'
    : 'border-emerald-200 bg-emerald-50 text-emerald-800';
}

export function OrderArchivesPageClient() {
  const { getToken } = useAuth();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [appliedStart, setAppliedStart] = useState('');
  const [appliedEnd, setAppliedEnd] = useState('');
  const [orders, setOrders] = useState<ArchivedOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadArchive = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchKitchenOrderArchive(() => getToken(), {
        startDate: appliedStart || undefined,
        endDate: appliedEnd || undefined,
      });
      setOrders(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load archives');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [appliedEnd, appliedStart, getToken]);

  useEffect(() => {
    void loadArchive();
  }, [loadArchive]);

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    setAppliedStart(startDate);
    setAppliedEnd(endDate);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">
          Order Archives
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Look up completed and canceled orders for bookkeeping and disputes.
        </p>
      </div>

      <form
        onSubmit={handleSearch}
        className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-5 shadow-sm sm:flex-row sm:flex-wrap sm:items-end"
      >
        <label className="flex min-w-[160px] flex-1 flex-col gap-1.5">
          <span className="text-xs font-bold uppercase tracking-wide text-neutral-500">
            Start Date
          </span>
          <input
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            className="rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#E85D04] focus:ring-2 focus:ring-[#E85D04]/20"
          />
        </label>

        <label className="flex min-w-[160px] flex-1 flex-col gap-1.5">
          <span className="text-xs font-bold uppercase tracking-wide text-neutral-500">
            End Date
          </span>
          <input
            type="date"
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
            className="rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#E85D04] focus:ring-2 focus:ring-[#E85D04]/20"
          />
        </label>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E85D04] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#d45303]"
        >
          <Search className="h-4 w-4" />
          Search
        </button>
      </form>

      {error ? <p className="text-sm font-medium text-red-600">{error}</p> : null}
      {loading ? (
        <p className="text-sm text-neutral-500">Loading archived orders…</p>
      ) : null}

      {!loading && orders.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-12 text-center">
          <p className="text-lg font-bold text-neutral-900">
            No archived orders found for this date range
          </p>
          <p className="mt-2 text-sm text-neutral-500">
            Try widening the dates, or check back after orders are delivered or
            canceled.
          </p>
        </div>
      ) : null}

      {!loading && orders.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-neutral-200">
              <thead className="bg-neutral-50">
                <tr>
                  {[
                    'Order ID',
                    'Date & Time',
                    'Customer',
                    'Items',
                    'Subtotal',
                    'Service Fee',
                    'Total',
                    'Status',
                  ].map((header) => (
                    <th
                      key={header}
                      className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-neutral-500"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-neutral-50/80">
                    <td className="px-5 py-4">
                      <span className="font-mono text-xs font-semibold text-[#E85D04]">
                        {order.id.slice(0, 8).toUpperCase()}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-neutral-700">
                      {formatDateTime(order.createdAt)}
                    </td>
                    <td className="px-5 py-4 text-sm font-semibold text-neutral-900">
                      {order.customerName?.trim() || '—'}
                    </td>
                    <td className="max-w-xs px-5 py-4 text-sm text-neutral-600">
                      {order.itemsSummary || '—'}
                    </td>
                    <td className="px-5 py-4 text-sm font-semibold text-neutral-800">
                      {formatPrice(order.subtotal)}
                    </td>
                    <td className="px-5 py-4 text-sm text-neutral-400">
                      {formatPrice(order.serviceFee)}
                    </td>
                    <td className="px-5 py-4 text-sm font-extrabold text-neutral-900">
                      {formatPrice(order.totalPrice)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-md border px-2.5 py-1 text-[11px] font-bold uppercase ${statusBadgeClass(order.status)}`}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}
