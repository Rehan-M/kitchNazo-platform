'use client';

import Link from 'next/link';

export function AuthRequiredPrompt({
  title,
  returnUrl,
}: {
  title: string;
  returnUrl: string;
}) {
  const signInUrl = `/sign-in?redirect_url=${encodeURIComponent(returnUrl)}`;
  const signUpUrl = `/sign-up?redirect_url=${encodeURIComponent(returnUrl)}&role=${
    returnUrl.includes('/apply/driver') ? 'driver' : 'kitchen_owner'
  }`;

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
      <h1 className="text-xl font-extrabold text-neutral-900">{title}</h1>
      <p className="mt-3 text-sm text-neutral-600">
        You need an account before submitting an application. Sign in or create one,
        then you&apos;ll return here automatically.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          href={signInUrl}
          className="rounded-xl border border-neutral-200 px-5 py-3 text-sm font-bold text-neutral-800"
        >
          Sign In
        </Link>
        <Link
          href={signUpUrl}
          className="rounded-xl bg-[#E85D04] px-5 py-3 text-sm font-bold uppercase tracking-wide text-white"
        >
          Create Account
        </Link>
      </div>
    </div>
  );
}

export function AlreadyApprovedCard({
  title,
  message,
  ctaHref,
  ctaLabel,
  accountHint,
}: {
  title: string;
  message: string;
  ctaHref: string;
  ctaLabel: string;
  /** Optional email / kitchen label so testers know which account is blocking re-apply */
  accountHint?: string | null;
}) {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
      <h1 className="text-xl font-extrabold text-emerald-900">{title}</h1>
      <p className="mt-3 text-sm text-emerald-800">{message}</p>
      {accountHint ? (
        <p className="mt-2 text-xs text-emerald-700">
          Signed in as <span className="font-semibold">{accountHint}</span>
        </p>
      ) : null}
      <Link
        href={ctaHref}
        className="mt-6 inline-block rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white"
      >
        {ctaLabel}
      </Link>
      <p className="mt-4 text-xs leading-relaxed text-emerald-800/80">
        Need to submit a new application? Sign out (avatar menu in the header)
        and create a different account, or clear this user&apos;s{' '}
        <code className="rounded bg-emerald-100 px-1">role</code> in the Clerk
        dashboard.
      </p>
    </div>
  );
}

export function PendingApplicationCard({
  type,
  onWithdraw,
  withdrawing = false,
}: {
  type: 'kitchen_owner' | 'driver';
  onWithdraw?: () => void;
  withdrawing?: boolean;
}) {
  const label = type === 'driver' ? 'driver' : 'kitchen owner';

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
      <h1 className="text-xl font-extrabold text-amber-900">Application under review</h1>
      <p className="mt-3 text-sm text-amber-800">
        Your {label} application is pending admin approval. You&apos;ll receive access once
        it&apos;s approved — usually within 1–2 business days.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/apply"
          className="inline-block rounded-xl border border-amber-300 bg-white px-5 py-3 text-sm font-bold text-amber-900"
        >
          Back to Applications
        </Link>
        {onWithdraw ? (
          <button
            type="button"
            onClick={() => onWithdraw()}
            disabled={withdrawing}
            className="rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-bold text-red-700 disabled:opacity-60"
          >
            {withdrawing ? 'Withdrawing…' : 'Withdraw & Re-apply'}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function ApplicationShell({
  eyebrow,
  title,
  backHref,
  children,
}: {
  eyebrow: string;
  title: string;
  backHref: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-2xl">
      <Link href={backHref} className="text-sm font-semibold text-[#E85D04]">
        ← Back to applications
      </Link>
      <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[#E85D04]">
        {eyebrow}
      </p>
      <h1 className="mt-2 text-2xl font-extrabold text-neutral-900">{title}</h1>
      <div className="mt-8 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
        {children}
      </div>
    </div>
  );
}

export function FormSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4">
      <h2 className="text-sm font-bold uppercase tracking-wide text-neutral-500">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-xs font-bold uppercase tracking-wide text-neutral-500">
        {label}
        {required ? ' *' : ''}
      </span>
      {children}
    </label>
  );
}

export const inputClass =
  'w-full rounded-lg border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-[#E85D04] focus:ring-2 focus:ring-[#E85D04]/20';
