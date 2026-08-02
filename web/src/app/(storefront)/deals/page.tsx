'use client';

import { AVAILABLE_KITCHENS } from '@/constants/kitchen-catalog';
import { resolveKitchenImageUrl } from '@/lib/public-kitchen-api';
import type { Promotion } from '@/types/menu';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ?? 'http://localhost:3000';

const PLACEHOLDER_IMAGE =
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80';

type DealCard = {
  kitchenId: string;
  kitchenName: string;
  promotion: Promotion;
};

export default function PublicDealsPage() {
  const [deals, setDeals] = useState<DealCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const run = async () => {
      const results = await Promise.all(
        AVAILABLE_KITCHENS.map(async (kitchen) => {
          try {
            const response = await fetch(
              `${API_BASE_URL}/api/promotions?kitchenId=${encodeURIComponent(kitchen.id)}&activeOnly=true`,
              { cache: 'no-store' },
            );

            if (!response.ok) return [];

            const promotions = (await response.json()) as Promotion[];
            return promotions
              .filter((promo) => promo.isActive)
              .map((promotion) => ({
                kitchenId: kitchen.id,
                kitchenName: kitchen.name,
                promotion,
              }));
          } catch {
            return [];
          }
        }),
      );

      if (mounted) {
        setDeals(results.flat());
        setLoading(false);
      }
    };

    void run();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">Deals</p>
        <h1 className="text-3xl font-extrabold text-[#1A1A1A]">Today&apos;s specials</h1>
        <p className="mt-2 max-w-2xl text-sm text-neutral-600">
          Active promotions from kitchens near you. Tap a deal to view the full menu.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-neutral-500">Loading deals…</p>
      ) : deals.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#F0E6DE] bg-white px-6 py-16 text-center">
          <p className="text-lg font-bold text-[#1A1A1A]">No active deals right now</p>
          <p className="mt-2 text-sm text-neutral-600">
            Check back soon — kitchens add new promotions regularly.
          </p>
          <Link
            href="/#kitchens"
            className="mt-6 inline-block rounded-xl bg-[#E85D04] px-5 py-3 text-sm font-bold text-white"
          >
            Browse kitchens
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {deals.map(({ kitchenId, kitchenName, promotion }) => {
            const bannerUrl =
              resolveKitchenImageUrl(promotion.bannerUrl) ?? PLACEHOLDER_IMAGE;

            return (
              <Link
                key={promotion.id}
                href={`/kitchen/${kitchenId}`}
                className="group overflow-hidden rounded-2xl border border-[#F0E6DE] bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative h-36">
                  <Image
                    src={bannerUrl}
                    alt={promotion.title}
                    fill
                    className="object-cover transition-transform group-hover:scale-105"
                    unoptimized={bannerUrl.includes('localhost')}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <span className="absolute left-3 top-3 rounded-full bg-[#E85D04] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                    Deal
                  </span>
                </div>
                <div className="space-y-2 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-[#E85D04]">
                    {kitchenName}
                  </p>
                  <h2 className="text-lg font-extrabold text-[#1A1A1A]">{promotion.title}</h2>
                  <p className="line-clamp-2 text-sm text-neutral-600">
                    {promotion.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}
