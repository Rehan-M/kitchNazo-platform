'use client';

import { BrandLogo } from '@/components/brand-logo';
import { inputClass } from '@/components/apply-form-shared';
import {
  inferRoleFromRedirect,
  loadRegistrationDraft,
  saveRegistrationDraft,
  type RegistrationRole,
} from '@/lib/registration-draft';
import { SignUp } from '@clerk/nextjs';
import { ChefHat, Car } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

const ROLE_OPTIONS = [
  {
    value: 'kitchen_owner' as const,
    label: 'Kitchen Owner',
    description: 'List your kitchen and receive orders',
    icon: ChefHat,
  },
  {
    value: 'driver' as const,
    label: 'Delivery Driver',
    description: 'Deliver orders in your area',
    icon: Car,
  },
];

function resolveInitialRole(
  roleParam: string | null,
  redirectUrl: string,
): RegistrationRole {
  if (roleParam === 'kitchen_owner' || roleParam === 'driver') {
    return roleParam;
  }

  return inferRoleFromRedirect(redirectUrl) ?? 'kitchen_owner';
}

export function SignUpForm() {
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get('redirect_url') ?? '/apply';
  const roleParam = searchParams.get('role');

  const [role, setRole] = useState<RegistrationRole>(() =>
    resolveInitialRole(roleParam, redirectParam),
  );
  const [fullKitchenAddress, setFullKitchenAddress] = useState('');

  useEffect(() => {
    const draft = loadRegistrationDraft();
    if (draft?.fullKitchenAddress) {
      setFullKitchenAddress(draft.fullKitchenAddress);
    }
    if (draft?.role) {
      setRole(draft.role);
    }
  }, []);

  useEffect(() => {
    saveRegistrationDraft({
      role,
      ...(role === 'kitchen_owner' && fullKitchenAddress.trim()
        ? { fullKitchenAddress: fullKitchenAddress.trim() }
        : {}),
    });
  }, [role, fullKitchenAddress]);

  const redirectUrl = useMemo(() => {
    if (redirectParam !== '/apply') {
      return redirectParam;
    }

    return role === 'driver' ? '/apply/driver' : '/apply/kitchen-owner';
  }, [redirectParam, role]);

  const canContinueSignUp =
    role === 'driver' || fullKitchenAddress.trim().length > 0;

  const signInHref = `/sign-in?redirect_url=${encodeURIComponent(redirectUrl)}`;

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F1EC] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex justify-center">
            <BrandLogo variant="full" size="xl" priority />
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-neutral-900">Create Account</h1>
          <p className="mt-2 text-sm text-neutral-600">
            Sign up to apply as a kitchen owner or delivery driver.
          </p>
        </div>

        <div className="mb-6 space-y-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-neutral-500">
              I am applying as *
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {ROLE_OPTIONS.map(({ value, label, description, icon: Icon }) => {
                const selected = role === value;

                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRole(value)}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      selected
                        ? 'border-[#E85D04] bg-[#FFF9F5] ring-2 ring-[#E85D04]/20'
                        : 'border-neutral-200 bg-white hover:border-neutral-300'
                    }`}
                  >
                    <Icon
                      className={`h-5 w-5 ${selected ? 'text-[#E85D04]' : 'text-neutral-400'}`}
                    />
                    <p className="mt-2 text-sm font-bold text-neutral-900">{label}</p>
                    <p className="mt-1 text-xs text-neutral-500">{description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {role === 'kitchen_owner' ? (
            <label className="block space-y-2">
              <span className="text-xs font-bold uppercase tracking-wide text-neutral-500">
                Full Kitchen Address *
              </span>
              <input
                required
                value={fullKitchenAddress}
                onChange={(event) => setFullKitchenAddress(event.target.value)}
                placeholder="45 King St W, Hamilton, ON L8P 1A1"
                className={inputClass}
              />
              <p className="text-xs text-neutral-500">
                We&apos;ll verify this address and pin your kitchen on the live map.
              </p>
            </label>
          ) : null}
        </div>

        {canContinueSignUp ? (
          <SignUp
            routing="path"
            path="/sign-up"
            signInUrl={signInHref}
            forceRedirectUrl={redirectUrl}
          />
        ) : (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Enter your full kitchen address above to continue with account creation.
          </div>
        )}

        <p className="mt-6 text-center text-sm text-neutral-600">
          Already have an account?{' '}
          <Link href={signInHref} className="font-bold text-[#E85D04] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
