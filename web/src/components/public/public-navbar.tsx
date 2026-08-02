import { BrandLogo } from '@/components/brand-logo';
import Link from 'next/link';

export function PublicNavbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-[#F0E6DE] bg-[#FFF9F5]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <BrandLogo variant="full" size="lg" priority />
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/sign-in?redirect_url=/"
            className="rounded-lg px-3 py-2 text-sm font-semibold text-neutral-700 transition-colors hover:text-[#E85D04] sm:px-4"
          >
            Sign In
          </Link>
          <Link
            href="/apply"
            className="rounded-xl bg-[#E85D04] px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-white shadow-sm transition-opacity hover:opacity-90 sm:px-5 sm:text-sm"
          >
            Join as Partner
          </Link>
        </nav>
      </div>
    </header>
  );
}
