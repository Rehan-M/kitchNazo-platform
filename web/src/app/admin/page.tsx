'use client';

import { AdminOverviewCards } from '@/components/admin-overview-cards';

export default function AdminHomePage() {
  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">
          Command Center
        </p>
        <h2 className="text-2xl font-extrabold text-neutral-900">Marketplace Overview</h2>
        <p className="mt-2 text-sm text-neutral-600">
          Monitor pending registrations, active kitchens, and driver operations across the
          platform.
        </p>
      </div>

      <AdminOverviewCards />

      <div className="grid gap-4 sm:grid-cols-2">
        <a
          href="/admin/registrations"
          className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm transition-colors hover:border-[#E85D04]"
        >
          <p className="text-sm font-bold text-neutral-900">Review Registrations</p>
          <p className="mt-2 text-sm text-neutral-600">
            Approve or reject kitchen owner and driver applications.
          </p>
        </a>
        <a
          href="/admin/entities"
          className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm transition-colors hover:border-[#E85D04]"
        >
          <p className="text-sm font-bold text-neutral-900">Manage Entities</p>
          <p className="mt-2 text-sm text-neutral-600">
            Search users, kitchens, and drivers. Suspend or restore accounts.
          </p>
        </a>
      </div>
    </div>
  );
}
