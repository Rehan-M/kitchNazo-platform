'use client';

import Link from 'next/link';
import { Search } from 'lucide-react';

type HeroSectionProps = {
  searchQuery: string;
  onSearchChange: (value: string) => void;
};

export function HeroSection({ searchQuery, onSearchChange }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-[#F0E6DE] bg-white px-6 py-10 shadow-sm sm:px-10 sm:py-14">
      <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#E85D04]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-[#E85D04]/10 blur-3xl" />

      <div className="relative mx-auto max-w-3xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E85D04]">
          Hamilton&apos;s Home Kitchen Marketplace
        </p>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[#1A1A1A] sm:text-5xl lg:text-6xl">
          Discover local kitchens
          <span className="block text-[#E85D04]">near you</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-neutral-600 sm:text-lg">
          Order from independent kitchens in your neighbourhood — fresh meals,
          artisan treats, and bold flavours delivered fast.
        </p>

        <div className="mx-auto mt-8 max-w-xl">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search kitchens, cuisines, or dishes…"
              className="w-full rounded-2xl border border-[#F0E6DE] bg-[#FFF9F5] py-4 pl-12 pr-4 text-base text-[#1A1A1A] shadow-inner outline-none transition-colors focus:border-[#E85D04] focus:ring-4 focus:ring-[#E85D04]/15"
            />
          </label>
        </div>

        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/apply"
            className="inline-flex w-full items-center justify-center rounded-2xl bg-[#E85D04] px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-[#E85D04]/30 transition-opacity hover:opacity-90 sm:w-auto"
          >
            Join KitcheNazo as a Partner
          </Link>
          <Link
            href="/sign-in?redirect_url=/"
            className="inline-flex w-full items-center justify-center rounded-2xl border border-[#F0E6DE] bg-white px-6 py-3.5 text-sm font-bold text-neutral-800 transition-colors hover:border-[#E85D04]/40 sm:w-auto"
          >
            Sign in to order
          </Link>
        </div>
      </div>
    </section>
  );
}
