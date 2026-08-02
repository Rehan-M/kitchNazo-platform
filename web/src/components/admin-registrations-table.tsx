'use client';

import { ApplicationReviewModal } from '@/components/application-review-modal';
import {
  approveRegistration,
  fetchPendingRegistrations,
  rejectRegistration,
} from '@/lib/admin-api';
import type { PendingRegistration } from '@/types/admin';
import { useAuth } from '@clerk/nextjs';
import { ClipboardCheck, Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

function formatType(type: PendingRegistration['type']) {
  return type === 'kitchen_owner' ? 'Kitchen Owner' : 'Driver';
}

function formatApplicationSummary(registration: PendingRegistration) {
  const data = registration.applicationData;

  if (registration.type === 'kitchen_owner') {
    const parts = [data.kitchenName, data.city, data.address].filter(Boolean);
    return parts.join(' · ') || '—';
  }

  const parts = [data.vehicleMake, data.vehicleModel, data.licensePlate].filter(
    Boolean,
  );
  return parts.join(' · ') || '—';
}

export function AdminRegistrationsTable() {
  const { getToken } = useAuth();
  const [registrations, setRegistrations] = useState<PendingRegistration[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);
  const [selected, setSelected] = useState<PendingRegistration | null>(null);

  const loadRegistrations = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchPendingRegistrations(() => getToken(), search);
      setRegistrations(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load registrations');
    } finally {
      setLoading(false);
    }
  }, [getToken, search]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      void loadRegistrations();
    }, 250);

    return () => clearTimeout(timeout);
  }, [loadRegistrations]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return registrations;

    return registrations.filter((registration) => {
      const haystack = [
        registration.email,
        registration.firstName,
        registration.lastName,
        registration.type,
        formatApplicationSummary(registration),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(term);
    });
  }, [registrations, search]);

  const handleApprove = async (registrationId: string) => {
    setActingId(registrationId);
    try {
      await approveRegistration(registrationId, () => getToken());
      setSelected(null);
      await loadRegistrations();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Approval failed');
    } finally {
      setActingId(null);
    }
  };

  const handleReject = async (registrationId: string) => {
    const reason = window.prompt('Optional rejection reason:') ?? undefined;

    setActingId(registrationId);
    try {
      await rejectRegistration(registrationId, () => getToken(), reason);
      setSelected(null);
      await loadRegistrations();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Rejection failed');
    } finally {
      setActingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name, email, or details…"
          className="w-full rounded-lg border border-neutral-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#E85D04] focus:ring-2 focus:ring-[#E85D04]/20"
        />
      </div>

      {error ? <p className="text-sm font-medium text-red-600">{error}</p> : null}
      {loading ? <p className="text-sm text-neutral-500">Loading registrations…</p> : null}

      {!loading && filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-12 text-center">
          <p className="text-lg font-bold text-neutral-900">No pending registrations</p>
          <p className="mt-2 text-sm text-neutral-500">
            New kitchen owner and driver applications will appear here.
          </p>
        </div>
      ) : null}

      {!loading && filtered.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-neutral-200">
              <thead className="bg-neutral-50">
                <tr>
                  <th className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Applicant
                  </th>
                  <th className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Type
                  </th>
                  <th className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Details
                  </th>
                  <th className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Submitted
                  </th>
                  <th className="px-5 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filtered.map((registration) => (
                  <tr key={registration.id} className="hover:bg-neutral-50/80">
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => setSelected(registration)}
                        className="text-left"
                      >
                        <p className="font-semibold text-neutral-900 underline-offset-2 hover:text-[#E85D04] hover:underline">
                          {registration.firstName} {registration.lastName}
                        </p>
                        <p className="text-xs text-neutral-500">
                          {registration.email}
                        </p>
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-neutral-700">
                        {formatType(registration.type)}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-neutral-600">
                      {formatApplicationSummary(registration)}
                    </td>
                    <td className="px-5 py-4 text-sm text-neutral-500">
                      {new Date(registration.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => setSelected(registration)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E85D04]/30 bg-[#FFF1E8] px-3 py-2 text-xs font-bold uppercase tracking-wide text-[#E85D04] transition-colors hover:border-[#E85D04] hover:bg-[#FFE4D1]"
                        >
                          <ClipboardCheck className="h-3.5 w-3.5" />
                          Review Application
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {selected ? (
        <ApplicationReviewModal
          registration={selected}
          acting={actingId === selected.id}
          onClose={() => {
            if (actingId) return;
            setSelected(null);
          }}
          onApprove={() => void handleApprove(selected.id)}
          onReject={() => void handleReject(selected.id)}
        />
      ) : null}
    </div>
  );
}
