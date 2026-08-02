'use client';

import type { Kitchen } from '@/constants/kitchen-catalog';
import Image from 'next/image';
import Link from 'next/link';

const PLACEHOLDER_IMAGE =
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80';

type KitchenStorefrontCardProps = {
  kitchen: Kitchen;
  dealLabel?: string | null;
  className?: string;
};

export function KitchenStorefrontCard({
  kitchen,
  dealLabel,
  className = '',
}: KitchenStorefrontCardProps) {
  const imageUrl = kitchen.mainImageUrl ?? PLACEHOLDER_IMAGE;

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-[#F0E6DE] bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-[#E85D04]/10 ${className}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-neutral-100">
        <Image
          src={imageUrl}
          alt={kitchen.name}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          sizes="280px"
          unoptimized={imageUrl.includes('localhost') || imageUrl.includes('127.0.0.1')}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <span
            className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
              kitchen.isOpen
                ? 'bg-emerald-500 text-white'
                : 'bg-neutral-800/80 text-white'
            }`}
          >
            {kitchen.isOpen ? 'Open' : 'Closed'}
          </span>
          {dealLabel ? (
            <span className="inline-flex max-w-[140px] truncate rounded-full bg-[#E85D04] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
              {dealLabel}
            </span>
          ) : null}
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-[#1A1A1A] shadow-sm">
            {kitchen.rating}
          </span>
          <span className="rounded-full bg-[#E85D04] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
            {kitchen.delivery}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-1 items-start gap-3">
          <span
            className={`mt-1.5 h-3 w-3 shrink-0 rounded-full shadow-[0_0_10px_currentColor] ${
              kitchen.isOpen
                ? 'bg-emerald-500 text-emerald-500'
                : 'bg-red-500 text-red-500'
            }`}
            aria-hidden
          />
          <div className="flex-1">
            <h3 className="text-lg font-extrabold text-[#1A1A1A]">{kitchen.name}</h3>
            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-neutral-600">
              {kitchen.tags}
            </p>
          </div>
        </div>

        <Link
          href={`/kitchen/${kitchen.id}`}
          className="inline-flex items-center justify-center rounded-xl bg-[#1A1A1A] px-4 py-3 text-sm font-bold text-white transition-colors group-hover:bg-[#E85D04]"
        >
          View Menu
        </Link>
      </div>
    </article>
  );
}
