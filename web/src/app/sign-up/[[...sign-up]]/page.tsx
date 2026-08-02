import { SignUpForm } from '@/components/sign-up-form';
import { Suspense } from 'react';

export const dynamic = 'force-dynamic';

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F4F1EC]">
          <p className="text-sm text-neutral-500">Loading sign up…</p>
        </div>
      }>
      <SignUpForm />
    </Suspense>
  );
}
