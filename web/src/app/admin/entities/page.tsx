import { AdminEntitiesDirectory } from '@/components/admin-entities-directory';

export default function AdminEntitiesPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">
          Directory
        </p>
        <h2 className="text-2xl font-extrabold text-neutral-900">Global Entity Directory</h2>
        <p className="mt-2 text-sm text-neutral-600">
          Search and manage all registered users, kitchens, and drivers.
        </p>
      </div>

      <AdminEntitiesDirectory />
    </div>
  );
}
