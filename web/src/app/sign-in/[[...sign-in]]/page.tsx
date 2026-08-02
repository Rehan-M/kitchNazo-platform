import { SignInForm } from '@/components/sign-in-form';
import { Suspense } from 'react';

export const dynamic = 'force-dynamic';

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F4F1EC]">
          <p className="text-sm text-neutral-500">Loading sign in…</p>
        </div>
      }>
      <SignInForm />
    </Suspense>
  );
}
