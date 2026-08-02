import { CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

type SuccessPageProps = {
  searchParams: Promise<{ type?: string }>;
};

export default async function ApplySuccessPage({ searchParams }: SuccessPageProps) {
  const params = await searchParams;
  const type = params.type === 'driver' ? 'driver' : 'kitchen_owner';

  const title =
    type === 'driver'
      ? 'Driver application submitted!'
      : 'Kitchen owner application submitted!';

  const message =
    type === 'driver'
      ? 'Our admin team will review your driver application. Once approved, your account will be upgraded and you can start accepting deliveries.'
      : 'Our admin team will review your kitchen application. Once approved, you will receive dashboard access to manage your menu and orders.';

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
      <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
      <h1 className="mt-4 text-2xl font-extrabold text-neutral-900">{title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-neutral-600">{message}</p>
      <p className="mt-4 text-xs text-neutral-500">
        You&apos;ll be notified once your application is approved. Check back by signing in
        — your role will update automatically in Clerk.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/apply"
          className="rounded-xl border border-neutral-200 px-5 py-3 text-sm font-bold text-neutral-800"
        >
          Back to Applications
        </Link>
        <Link
          href="/sign-in"
          className="rounded-xl bg-[#E85D04] px-5 py-3 text-sm font-bold uppercase tracking-wide text-white"
        >
          Sign In
        </Link>
      </div>
    </div>
  );
}
