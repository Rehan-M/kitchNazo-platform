'use client';

import { DealCard } from '@/components/deal-card';
import { HorizontalScrollSection } from '@/components/horizontal-scroll-section';
import { MenuCard } from '@/components/menu-card';
import {
  AVAILABLE_KITCHENS,
  type Kitchen,
} from '@/constants/kitchen-catalog';
import { loadStorefrontKitchens } from '@/lib/public-kitchen-api';
import type { MenuItem, Promotion } from '@/types/menu';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ?? 'http://localhost:3000';

const BANNER_PLACEHOLDER =
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1600&q=80';

function pickDealItems(items: MenuItem[], hasActivePromotion: boolean): MenuItem[] {
  const specials = items.filter(
    (item) => item.category.toLowerCase() === 'specials',
  );

  if (specials.length > 0) {
    return specials;
  }

  if (hasActivePromotion) {
    return items.slice(0, Math.min(6, items.length));
  }

  return [];
}

export default function PublicKitchenMenuPage() {
  const params = useParams();
  const router = useRouter();
  const kitchenId = Array.isArray(params.id) ? params.id[0] : params.id ?? '';

  const [kitchen, setKitchen] = useState<Kitchen | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const run = async () => {
      const catalogKitchen = AVAILABLE_KITCHENS.find((item) => item.id === kitchenId);
      const [merged] = await loadStorefrontKitchens(
        catalogKitchen ? [catalogKitchen] : [],
      );

      let items: MenuItem[] = [];
      let promos: Promotion[] = [];

      try {
        const [menuResponse, promoResponse] = await Promise.all([
          fetch(
            `${API_BASE_URL}/api/menu-items?kitchenId=${encodeURIComponent(kitchenId)}&activeOnly=true`,
            { cache: 'no-store' },
          ),
          fetch(
            `${API_BASE_URL}/api/promotions?kitchenId=${encodeURIComponent(kitchenId)}&activeOnly=true`,
            { cache: 'no-store' },
          ),
        ]);

        if (menuResponse.ok) {
          items = (await menuResponse.json()) as MenuItem[];
        }

        if (promoResponse.ok) {
          promos = (await promoResponse.json()) as Promotion[];
        }
      } catch {
        items = [];
        promos = [];
      }

      if (mounted) {
        setKitchen(merged ?? catalogKitchen ?? null);
        setMenuItems(items);
        setPromotions(promos.filter((promo) => promo.isActive));
        setLoading(false);
      }
    };

    void run();

    return () => {
      mounted = false;
    };
  }, [kitchenId]);

  const activePromotion = promotions[0] ?? null;
  const dealItems = useMemo(
    () => pickDealItems(menuItems, promotions.length > 0),
    [menuItems, promotions.length],
  );

  const handleAddItem = () => {
    router.push('/sign-in?redirect_url=' + encodeURIComponent(`/kitchen/${kitchenId}`));
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-neutral-500">
        Loading kitchen…
      </div>
    );
  }

  if (!kitchen) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="text-2xl font-extrabold text-[#1A1A1A]">Kitchen not found</h1>
        <Link href="/#kitchens" className="mt-4 inline-block font-bold text-[#E85D04]">
          ← Back to kitchens
        </Link>
      </div>
    );
  }

  const heroImage = kitchen.mainImageUrl ?? BANNER_PLACEHOLDER;
  const dealBadge = activePromotion?.title ?? "Today's Deal";

  return (
    <div className="min-h-screen bg-[#FFF9F5]">
      {/* Full-width hero banner */}
      <div className="relative h-56 w-full sm:h-72 md:h-80 lg:h-96">
        <Image
          src={heroImage}
          alt={kitchen.name}
          fill
          priority
          className="object-cover"
          sizes="100vw"
          unoptimized={heroImage.includes('localhost') || heroImage.includes('127.0.0.1')}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/10" />

        <div className="absolute inset-x-0 bottom-0">
          <div className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
            <Link
              href="/#kitchens"
              className="mb-4 inline-block text-sm font-semibold text-white/90 hover:text-white"
            >
              ← Back to kitchens
            </Link>
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
              {kitchen.name}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-white/90 sm:text-base">{kitchen.tags}</p>
          </div>
        </div>
      </div>

      {/* Kitchen meta header */}
      <div className="border-b border-[#F0E6DE] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
            {kitchen.rating}
          </span>
          <span className="rounded-full bg-[#FFF0E6] px-3 py-1 text-xs font-bold text-[#E85D04]">
            {kitchen.delivery}
          </span>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${
              kitchen.isOpen
                ? 'bg-emerald-50 text-emerald-800'
                : 'bg-neutral-100 text-neutral-600'
            }`}
          >
            {kitchen.isOpen ? 'Open now' : 'Currently closed'}
          </span>
          {activePromotion ? (
            <span className="rounded-full border border-[#E85D04]/30 bg-[#FFF0E6] px-3 py-1 text-xs font-bold text-[#E85D04]">
              {activePromotion.title}
            </span>
          ) : null}
        </div>
      </div>

      {/* Main content */}
      <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <HorizontalScrollSection
          title="Menu Items"
          subtitle="Scroll to explore the full menu"
          isEmpty={menuItems.length === 0}
          emptyMessage="Menu coming soon. Check back shortly for new dishes."
        >
          {menuItems.map((item) => (
            <MenuCard key={item.id} item={item} onAdd={handleAddItem} />
          ))}
        </HorizontalScrollSection>

        <HorizontalScrollSection
          title="Today's Deals"
          subtitle={
            activePromotion
              ? activePromotion.description
              : 'Limited-time offers from this kitchen'
          }
          isEmpty={dealItems.length === 0}
          emptyMessage="No deals available right now. Browse the full menu above."
        >
          {dealItems.map((item) => (
            <DealCard
              key={`deal-${item.id}`}
              item={item}
              badgeLabel={dealBadge}
              onAdd={handleAddItem}
            />
          ))}
        </HorizontalScrollSection>

        <div className="rounded-2xl border border-[#F0E6DE] bg-white p-6 text-center shadow-sm sm:p-8">
          <p className="text-lg font-bold text-[#1A1A1A]">Ready to order?</p>
          <p className="mt-2 text-sm text-neutral-600">
            Sign in to add items to your cart and check out.
          </p>
          <Link
            href={`/sign-in?redirect_url=${encodeURIComponent(`/kitchen/${kitchenId}`)}`}
            className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#E85D04] px-6 py-3 text-sm font-bold uppercase tracking-wide text-white"
          >
            Sign in to order
          </Link>
        </div>
      </div>
    </div>
  );
}
