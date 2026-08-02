'use client';

import { BrandLogo } from '@/components/brand-logo';
import { useAuth, useClerk, UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import { useState } from 'react';

export function ApplyHeader() {
  const { isLoaded, isSignedIn } = useAuth();
  const { signOut } = useClerk();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut({ redirectUrl: '/apply' });
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <header className="border-b border-neutral-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/apply" className="flex items-center gap-3">
          <BrandLogo variant="full" size="md" priority />
          <p className="text-sm font-semibold text-neutral-900">
            Partner Applications
          </p>
        </Link>
        <div className="flex items-center gap-3 text-sm">
          {!isLoaded ? (
            <span className="text-neutral-400">…</span>
          ) : isSignedIn ? (
            <>
              <Link
                href="/orders"
                className="font-semibold text-neutral-600 hover:text-neutral-900"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                disabled={signingOut}
                className="font-semibold text-neutral-600 hover:text-neutral-900 disabled:opacity-60"
              >
                {signingOut ? 'Signing out…' : 'Sign out'}
              </button>
              <UserButton />
            </>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="font-semibold text-neutral-600 hover:text-neutral-900"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up?redirect_url=/apply/kitchen-owner&role=kitchen_owner"
                className="rounded-lg bg-[#E85D04] px-4 py-2 text-xs font-bold uppercase tracking-wide text-white"
              >
                Create Account
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
