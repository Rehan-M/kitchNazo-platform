'use client';

import { fetchAdminOverview } from '@/lib/admin-api';
import type { AdminOverview } from '@/types/admin';
import { useAuth } from '@clerk/nextjs';
import { Car, ChefHat, Clock3, Users } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

const CARDS = [
  {
    key: 'pendingRegistrations' as const,
    label: 'Pending Requests',
    icon: Clock3,
    href: '/admin/registrations',
    accent: 'text-amber-700',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
  },
  {
    key: 'activeKitchens' as const,
    label: 'Active Kitchens',
    icon: ChefHat,
    href: '/admin/entities',
    accent: 'text-emerald-700',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
  },
  {
    key: 'activeDrivers' as const,
    label: 'Active Drivers',
    icon: Car,
    href: '/admin/entities',
    accent: 'text-sky-700',
    bg: 'bg-sky-50',
    border: 'border-sky-200',
  },
  {
    key: 'totalUsers' as const,
    label: 'Total Users',
    icon: Users,
    href: '/admin/entities',
    accent: 'text-neutral-700',
    bg: 'bg-neutral-50',
    border: 'border-neutral-200',
  },
];

export function AdminOverviewCards() {
  const { getToken } = useAuth();
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchAdminOverview(() => getToken());
      setOverview(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load overview');
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  if (loading) {
    return <p className="text-sm text-neutral-500">Loading overview…</p>;
  }

  if (error) {
    return <p className="text-sm font-medium text-red-600">{error}</p>;
  }

  if (!overview) return null;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {CARDS.map(({ key, label, icon: Icon, href, accent, bg, border }) => (
          <Link
            key={key}
            href={href}
            className={`rounded-xl border ${border} ${bg} p-5 shadow-sm transition-transform hover:-translate-y-0.5`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-neutral-500">
                  {label}
                </p>
                <p className={`mt-2 text-3xl font-extrabold ${accent}`}>
                  {overview[key]}
                </p>
              </div>
              <Icon className={`h-6 w-6 ${accent}`} />
            </div>
          </Link>
        ))}
      </div>

      {overview.suspendedUsers > 0 ? (
        <p className="text-sm text-neutral-600">
          <span className="font-semibold text-red-700">{overview.suspendedUsers}</span>{' '}
          suspended user{overview.suspendedUsers === 1 ? '' : 's'} on the platform.
        </p>
      ) : null}
    </div>
  );
}
