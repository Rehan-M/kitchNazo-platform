import { getKitchenId, getKitchenMetadata, getKitchenName } from '@/lib/kitchen-auth';
import { currentUser } from '@clerk/nextjs/server';
import { KeyRound, Link2, ShieldCheck, Camera } from 'lucide-react';
import Link from 'next/link';

export default async function SettingsPage() {
  const user = await currentUser();
  const metadata = getKitchenMetadata(user);
  const kitchenId = getKitchenId(user);
  const kitchenName = getKitchenName(user);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Kitchen identity and connectivity configuration for order sync.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2 text-[#E85D04]">
            <ShieldCheck className="h-5 w-5" />
            <h2 className="text-sm font-bold uppercase tracking-wide">
              Staff Profile
            </h2>
          </div>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="font-semibold text-neutral-500">Clerk User ID</dt>
              <dd className="mt-1 font-mono text-neutral-900">{user?.id}</dd>
            </div>
            <div>
              <dt className="font-semibold text-neutral-500">Role</dt>
              <dd className="mt-1 font-semibold text-neutral-900">
                {metadata.role ?? 'not set'}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-neutral-500">Kitchen Name</dt>
              <dd className="mt-1 font-semibold text-neutral-900">{kitchenName}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2 text-[#E85D04]">
            <KeyRound className="h-5 w-5" />
            <h2 className="text-sm font-bold uppercase tracking-wide">
              Kitchen Identity
            </h2>
          </div>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="font-semibold text-neutral-500">Kitchen ID</dt>
              <dd className="mt-1 font-mono text-lg font-bold text-neutral-900">
                {kitchenId ?? '—'}
              </dd>
            </div>
            <p className="text-neutral-600">
              Customer app orders must include this{' '}
              <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-xs">
                kitchenId
              </code>{' '}
              so this dashboard only shows relevant tickets.
            </p>
          </dl>
        </section>

        <section className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center gap-2 text-[#E85D04]">
            <Link2 className="h-5 w-5" />
            <h2 className="text-sm font-bold uppercase tracking-wide">
              Sync With Customer App
            </h2>
          </div>
          <ol className="list-decimal space-y-2 pl-5 text-sm text-neutral-700">
            <li>
              In Clerk Dashboard, set staff user public metadata:{' '}
              <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-xs">
                {`{ "role": "kitchen_owner", "kitchenId": "1", "kitchenName": "ROZ & NAZ" }`}
              </code>
            </li>
            <li>
              When a customer checks out in the mobile app, POST the order to your
              NestJS backend with{' '}
              <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-xs">
                kitchenId
              </code>{' '}
              matching the menu they ordered from.
            </li>
            <li>
              This dashboard should fetch{' '}
              <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-xs">
                GET /orders?kitchenId={'{kitchenId}'}
              </code>{' '}
              using the signed-in staff member&apos;s metadata.
            </li>
            <li>
              Status updates from Accept / Preparing / Ready buttons should PATCH
              the same order record so the customer tracking screen stays in sync.
            </li>
          </ol>
        </section>

        <section className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center gap-2 text-[#E85D04]">
            <Camera className="h-5 w-5" />
            <h2 className="text-sm font-bold uppercase tracking-wide">
              Kitchen Photos
            </h2>
          </div>
          <p className="mb-4 text-sm text-neutral-600">
            Upload hero and gallery photos for your kitchen. The main image appears on
            customer kitchen cards in the mobile app.
          </p>
          <Link
            href="/settings/photos"
            className="inline-flex rounded-xl bg-[#E85D04] px-4 py-2.5 text-sm font-bold uppercase tracking-wide text-white"
          >
            Manage Photos
          </Link>
        </section>
      </div>
    </div>
  );
}
