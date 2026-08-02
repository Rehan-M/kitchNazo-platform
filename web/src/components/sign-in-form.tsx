'use client';

import { BrandLogo } from '@/components/brand-logo';
import { SignIn } from '@clerk/nextjs';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

export function SignInForm() {
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect_url') ?? '/orders';

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F1EC] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex justify-center">
            <BrandLogo variant="full" size="xl" priority />
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-neutral-900">Sign In</h1>
          <p className="mt-2 text-sm text-neutral-600">
            Kitchen staff, drivers, and admins sign in here.
          </p>
        </div>
        <SignIn
          routing="path"
          path="/sign-in"
          signUpUrl={`/sign-up?redirect_url=${encodeURIComponent(redirectUrl)}`}
          forceRedirectUrl={redirectUrl}
        />
        <p className="mt-6 text-center text-sm text-neutral-600">
          New partner?{' '}
          <Link href="/apply" className="font-bold text-[#E85D04] hover:underline">
            Apply as Kitchen Owner or Driver
          </Link>
        </p>
      </div>
    </div>
  );
}
