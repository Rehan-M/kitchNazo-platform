'use client';

import {
  fetchAdminCustomers,
  fetchAdminDrivers,
  fetchAdminKitchens,
  fetchAdminUsers,
  setDriverSuspended,
  setKitchenSuspended,
  setUserSuspended,
} from '@/lib/admin-api';
import type {
  AdminCustomer,
  AdminDriver,
  AdminKitchen,
  AdminUser,
  EntityTab,
} from '@/types/admin';
import { formatUserRole } from '@/types/admin';
import { useAuth } from '@clerk/nextjs';
import { Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

const TABS: { id: EntityTab; label: string }[] = [
  { id: 'kitchens', label: 'Kitchens' },
  { id: 'drivers', label: 'Drivers' },
  { id: 'customers', label: 'Customers' },
  { id: 'users', label: 'All Users' },
];

export function AdminEntitiesDirectory() {
  const { getToken } = useAuth();
  const [activeTab, setActiveTab] = useState<EntityTab>('kitchens');
  const [search, setSearch] = useState('');
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [kitchens, setKitchens] = useState<AdminKitchen[]>([]);
  const [drivers, setDrivers] = useState<AdminDriver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);

  const loadEntities = useCallback(async () => {
    try {
      setLoading(true);
      const tokenGetter = () => getToken();

      if (activeTab === 'users') {
        setUsers(await fetchAdminUsers(tokenGetter, search));
      } else if (activeTab === 'customers') {
        setCustomers(await fetchAdminCustomers(tokenGetter, search));
      } else if (activeTab === 'kitchens') {
        setKitchens(await fetchAdminKitchens(tokenGetter, search));
      } else {
        setDrivers(await fetchAdminDrivers(tokenGetter, search));
      }

      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load entities');
    } finally {
      setLoading(false);
    }
  }, [activeTab, getToken, search]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      void loadEntities();
    }, 250);

    return () => clearTimeout(timeout);
  }, [loadEntities]);

  const handleSuspendUser = async (user: AdminUser) => {
    const nextSuspended = !user.isSuspended;
    const confirmed = window.confirm(
      nextSuspended
        ? `Suspend ${user.email}? They will be logged out and blocked from signing in.`
        : `Restore access for ${user.email}?`,
    );

    if (!confirmed) return;

    setActingId(user.id);
    try {
      await setUserSuspended(user.id, nextSuspended, () => getToken());
      await loadEntities();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setActingId(null);
    }
  };

  const handleSuspendCustomer = async (customer: AdminCustomer) => {
    if (!customer.userId) return;

    const nextSuspended = !customer.isSuspended;
    const label = customer.email ?? 'this customer';
    const confirmed = window.confirm(
      nextSuspended
        ? `Suspend ${label}? They will be logged out and blocked from signing in.`
        : `Restore access for ${label}?`,
    );

    if (!confirmed) return;

    setActingId(customer.id);
    try {
      await setUserSuspended(customer.userId, nextSuspended, () => getToken());
      await loadEntities();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setActingId(null);
    }
  };

  const handleSuspendKitchen = async (kitchen: AdminKitchen) => {
    const nextSuspended = !kitchen.isSuspended;
    const confirmed = window.confirm(
      nextSuspended
        ? `Suspend kitchen "${kitchen.name}"? The owner will be blocked from signing in.`
        : `Restore kitchen "${kitchen.name}"?`,
    );

    if (!confirmed) return;

    setActingId(kitchen.id);
    try {
      await setKitchenSuspended(kitchen.id, nextSuspended, () => getToken());
      await loadEntities();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setActingId(null);
    }
  };

  const handleSuspendDriver = async (driver: AdminDriver) => {
    const nextSuspended = !driver.isSuspended;
    const label = driver.email ?? driver.licensePlate;
    const confirmed = window.confirm(
      nextSuspended
        ? `Suspend driver ${label}? They will be logged out and blocked from signing in.`
        : `Restore driver ${label}?`,
    );

    if (!confirmed) return;

    setActingId(driver.id);
    try {
      await setDriverSuspended(driver.id, nextSuspended, () => getToken());
      await loadEntities();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setActingId(null);
    }
  };

  const searchPlaceholder =
    activeTab === 'users'
      ? 'Search all users…'
      : activeTab === 'customers'
        ? 'Search customers…'
        : `Search ${activeTab}…`;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex flex-wrap rounded-xl border border-neutral-200 bg-white p-1 shadow-sm">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-lg px-4 py-2 text-sm font-bold transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#E85D04] text-white'
                  : 'text-neutral-600 hover:bg-neutral-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded-lg border border-neutral-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#E85D04] focus:ring-2 focus:ring-[#E85D04]/20"
          />
        </div>
      </div>

      {error ? <p className="text-sm font-medium text-red-600">{error}</p> : null}
      {loading ? (
        <p className="text-sm text-neutral-500">
          Loading{' '}
          {activeTab === 'users'
            ? 'all users'
            : activeTab === 'customers'
              ? 'customers'
              : activeTab}
          …
        </p>
      ) : null}

      {!loading && activeTab === 'customers' ? (
        <EntityTable
          emptyMessage="No customers found"
          headers={['Customer', 'User Email', 'Delivery Address', 'Status', 'Actions']}
          rows={customers.map((customer) => ({
            id: customer.id,
            cells: [
              <div key="customer">
                <p className="font-semibold text-neutral-900">
                  {[customer.firstName, customer.lastName].filter(Boolean).join(' ') ||
                    'Customer'}
                </p>
                <p className="text-xs text-neutral-500">
                  Customer ID: {customer.id.slice(0, 8)}
                </p>
              </div>,
              <span key="email" className="text-sm text-neutral-700">
                {customer.email ?? '—'}
              </span>,
              <span key="address" className="max-w-xs text-sm text-neutral-600">
                {customer.address?.trim() || '—'}
              </span>,
              <StatusBadge key="status" suspended={customer.isSuspended} />,
              <SuspendButton
                key="action"
                suspended={customer.isSuspended}
                disabled={actingId === customer.id}
                onClick={() => void handleSuspendCustomer(customer)}
              />,
            ],
          }))}
        />
      ) : null}

      {!loading && activeTab === 'users' ? (
        <EntityTable
          emptyMessage="No users found"
          headers={['Email', 'Clerk ID', 'Role', 'Status', 'Actions']}
          rows={users.map((user) => ({
            id: user.id,
            cells: [
              <div key="email">
                <p className="font-semibold text-neutral-900">{user.email}</p>
                <p className="text-xs text-neutral-500">
                  {user.firstName} {user.lastName}
                </p>
              </div>,
              <span
                key="clerk"
                className="font-mono text-xs text-neutral-600"
                title={user.clerkUserId ?? undefined}
              >
                {user.clerkUserId ?? '—'}
              </span>,
              <span
                key="role"
                className="text-sm font-medium text-neutral-700"
              >
                {formatUserRole(user.role)}
              </span>,
              <StatusBadge key="status" suspended={user.isSuspended} />,
              <SuspendButton
                key="action"
                suspended={user.isSuspended}
                disabled={actingId === user.id}
                onClick={() => void handleSuspendUser(user)}
              />,
            ],
          }))}
        />
      ) : null}

      {!loading && activeTab === 'kitchens' ? (
        <EntityTable
          emptyMessage="No kitchens found"
          headers={['Kitchen', 'Owner', 'Location', 'Status', 'Actions']}
          rows={kitchens.map((kitchen) => ({
            id: kitchen.id,
            cells: [
              <div key="kitchen">
                <p className="font-semibold text-neutral-900">{kitchen.name}</p>
                <p className="text-xs text-neutral-500">
                  ID: {kitchen.externalKitchenId ?? kitchen.id.slice(0, 8)}
                </p>
              </div>,
              <span key="owner" className="text-sm text-neutral-600">
                {kitchen.ownerEmail ?? '—'}
              </span>,
              <span key="location" className="text-sm text-neutral-600">
                {kitchen.city} · {kitchen.address}
              </span>,
              <StatusBadge key="status" suspended={kitchen.isSuspended} />,
              <SuspendButton
                key="action"
                suspended={kitchen.isSuspended}
                disabled={actingId === kitchen.id}
                onClick={() => void handleSuspendKitchen(kitchen)}
              />,
            ],
          }))}
        />
      ) : null}

      {!loading && activeTab === 'drivers' ? (
        <EntityTable
          emptyMessage="No drivers found"
          headers={['Driver', 'Vehicle', 'Plate', 'Status', 'Actions']}
          rows={drivers.map((driver) => ({
            id: driver.id,
            cells: [
              <div key="driver">
                <p className="font-semibold text-neutral-900">
                  {driver.firstName} {driver.lastName}
                </p>
                <p className="text-xs text-neutral-500">{driver.email ?? '—'}</p>
              </div>,
              <span key="vehicle" className="text-sm text-neutral-600">
                {driver.vehicleMake} {driver.vehicleModel}
              </span>,
              <span key="plate" className="text-sm font-mono text-neutral-700">
                {driver.licensePlate}
              </span>,
              <StatusBadge key="status" suspended={driver.isSuspended} />,
              <SuspendButton
                key="action"
                suspended={driver.isSuspended}
                disabled={actingId === driver.id}
                onClick={() => void handleSuspendDriver(driver)}
              />,
            ],
          }))}
        />
      ) : null}
    </div>
  );
}

function StatusBadge({ suspended }: { suspended: boolean }) {
  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wide ${
        suspended
          ? 'border-red-200 bg-red-50 text-red-800'
          : 'border-emerald-200 bg-emerald-50 text-emerald-800'
      }`}
    >
      {suspended ? 'Suspended' : 'Active'}
    </span>
  );
}

function SuspendButton({
  suspended,
  disabled,
  onClick,
}: {
  suspended: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`rounded-lg border px-3 py-2 text-xs font-bold uppercase tracking-wide disabled:opacity-60 ${
        suspended
          ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
          : 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
      }`}
    >
      {suspended ? 'Restore' : 'Suspend'}
    </button>
  );
}

function EntityTable({
  headers,
  rows,
  emptyMessage,
}: {
  headers: string[];
  rows: { id: string; cells: React.ReactNode[] }[];
  emptyMessage: string;
}) {
  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-12 text-center">
        <p className="text-sm text-neutral-500">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-neutral-200">
          <thead className="bg-neutral-50">
            <tr>
              {headers.map((header) => (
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
            {rows.map((row) => (
              <tr key={row.id} className="hover:bg-neutral-50/80">
                {row.cells.map((cell, index) => (
                  <td key={`${row.id}-${index}`} className="px-5 py-4">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
