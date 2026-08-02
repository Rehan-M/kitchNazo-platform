import { AdminRegistrationsTable } from '@/components/admin-registrations-table';

export default function AdminRegistrationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">
          Approvals
        </p>
        <h2 className="text-2xl font-extrabold text-neutral-900">Pending Registrations</h2>
        <p className="mt-2 text-sm text-neutral-600">
          Review kitchen owner and driver applications before they join the marketplace.
        </p>
      </div>

      <AdminRegistrationsTable />
    </div>
  );
}
