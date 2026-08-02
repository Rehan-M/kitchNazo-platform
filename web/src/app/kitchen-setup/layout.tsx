import { BrandLogo } from '@/components/brand-logo';
import Link from 'next/link';

export default function KitchenSetupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F4F1EC]">
      <header className="border-b border-neutral-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <BrandLogo variant="full" size="md" priority />
            <p className="text-sm font-semibold text-neutral-900">Kitchen Setup</p>
          </Link>
          <Link
            href="/orders"
            className="text-sm font-semibold text-neutral-600 hover:text-neutral-900"
          >
            Dashboard
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">{children}</main>
    </div>
  );
}
