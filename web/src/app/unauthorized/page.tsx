import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F1EC] px-4">
      <div className="max-w-md rounded-xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
        <ShieldAlert className="mx-auto h-12 w-12 text-[#E85D04]" />
        <h1 className="mt-4 text-xl font-extrabold text-neutral-900">
          Access Denied
        </h1>
        <p className="mt-3 text-sm text-neutral-600">
          Your account is not authorized for this area. For the kitchen dashboard,
          ask an admin to set your Clerk public metadata role to{' '}
          <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-xs">
            kitchen_owner
          </code>{' '}
          or{' '}
          <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-xs">
            kitchen_staff
          </code>
          . For the admin console, use{' '}
          <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-xs">
            admin
          </code>
          .
        </p>
        <Link
          href="/sign-in"
          className="mt-6 inline-block rounded-lg bg-[#E85D04] px-5 py-2.5 text-sm font-bold text-white"
        >
          Back to Sign In
        </Link>
        <Link
          href="/apply"
          className="mt-3 inline-block text-sm font-semibold text-[#E85D04] hover:underline"
        >
          Apply as Kitchen Owner or Driver
        </Link>
      </div>
    </div>
  );
}
