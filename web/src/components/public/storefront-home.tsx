'use client';

import {
  AVAILABLE_KITCHENS,
  HAMILTON_CENTER,
  kitchenServesFoodType,
  type Kitchen,
} from '@/constants/kitchen-catalog';
import { FoodTypeMenu } from '@/components/public/food-type-menu';
import { HorizontalScrollSection } from '@/components/horizontal-scroll-section';
import { KitchenStorefrontCard } from '@/components/public/kitchen-storefront-card';
import { useDeliveryAddressLabel } from '@/components/public/storefront-header';
import { filterKitchensByRadius } from '@/lib/geo';
import { loadStorefrontKitchens } from '@/lib/public-kitchen-api';
import { useStorefrontUi } from '@/lib/storefront-ui-context';
import type { Promotion } from '@/types/menu';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useState } from 'react';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ?? 'http://localhost:3000';

const KitchenMapView = dynamic(
  () =>
    import('@/components/public/kitchen-map-view').then((module) => module.KitchenMapView),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[min(70vh,720px)] min-h-[480px] w-full items-center justify-center bg-white">
        <p className="text-sm text-neutral-500">Loading map…</p>
      </div>
    ),
  },
);

const CARD_CLASS = 'w-[260px] shrink-0 sm:w-[280px]';

async function fetchActivePromotionKitchenIds(
  kitchenIds: string[],
): Promise<Map<string, string>> {
  const dealLabels = new Map<string, string>();

  await Promise.all(
    kitchenIds.map(async (kitchenId) => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/promotions?kitchenId=${encodeURIComponent(kitchenId)}&activeOnly=true`,
          { cache: 'no-store' },
        );

        if (!response.ok) return;

        const promotions = (await response.json()) as Promotion[];
        const active = promotions.find((promo) => promo.isActive);
        if (active) {
          dealLabels.set(kitchenId, active.title);
        }
      } catch {
        // Skip kitchens that fail to load promotions.
      }
    }),
  );

  return dealLabels;
}

export function StorefrontHome() {
  const {
    searchQuery,
    viewMode,
    setUserLocationLabel,
    setShowMapToggle,
  } = useStorefrontUi();

  const [kitchens, setKitchens] = useState<Kitchen[]>(AVAILABLE_KITCHENS);
  const [selectedFoodType, setSelectedFoodType] = useState('All');
  const [loading, setLoading] = useState(true);
  const [radiusKm, setRadiusKm] = useState(25);
  const [mapKitchens, setMapKitchens] = useState<Kitchen[]>([]);
  const [dealLabelsByKitchenId, setDealLabelsByKitchenId] = useState<Map<string, string>>(
    () => new Map(),
  );
  const [userLocation, setUserLocation] = useState({
    lat: HAMILTON_CENTER.latitude,
    lng: HAMILTON_CENTER.longitude,
  });

  const addressLabel = useDeliveryAddressLabel(userLocation);

  useEffect(() => {
    setShowMapToggle(true);
    return () => {
      setShowMapToggle(false);
    };
  }, [setShowMapToggle]);

  useEffect(() => {
    setUserLocationLabel(addressLabel);
  }, [addressLabel, setUserLocationLabel]);

  const handleUserLocationChange = useCallback(
    (location: { lat: number; lng: number }) => {
      setUserLocation(location);
    },
    [],
  );

  const handleVisibleKitchensChange = useCallback((visible: Kitchen[]) => {
    setMapKitchens(visible);
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      () => {
        // Keep Hamilton default when permission is denied.
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60_000 },
    );
  }, []);

  useEffect(() => {
    let mounted = true;

    const run = async () => {
      const merged = await loadStorefrontKitchens(AVAILABLE_KITCHENS);
      if (!mounted) return;

      setKitchens(merged);
      setLoading(false);

      const dealLabels = await fetchActivePromotionKitchenIds(merged.map((kitchen) => kitchen.id));
      if (mounted) {
        setDealLabelsByKitchenId(dealLabels);
      }
    };

    void run();
    const intervalId = window.setInterval(() => {
      void run();
    }, 10_000);

    return () => {
      mounted = false;
      window.clearInterval(intervalId);
    };
  }, []);

  const kitchensInRadius = useMemo(
    () => filterKitchensByRadius(kitchens, userLocation, radiusKm),
    [kitchens, userLocation, radiusKm],
  );

  const filteredKitchens = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return kitchensInRadius.filter((kitchen) => {
      if (!kitchenServesFoodType(kitchen, selectedFoodType)) return false;

      if (!query) return true;

      const haystack = [kitchen.name, kitchen.tags, ...kitchen.foodTypes, ...kitchen.kitchenTypes]
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [kitchensInRadius, searchQuery, selectedFoodType]);

  const dealKitchens = useMemo(() => {
    return filteredKitchens.filter((kitchen) => dealLabelsByKitchenId.has(kitchen.id));
  }, [filteredKitchens, dealLabelsByKitchenId]);

  const mapSourceKitchens = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return kitchens;

    return kitchens.filter((kitchen) => {
      const haystack = [kitchen.name, kitchen.tags, ...kitchen.foodTypes, ...kitchen.kitchenTypes]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [kitchens, searchQuery]);

  if (viewMode === 'map') {
    return (
      <div className="w-full">
        <section id="live-map" className="w-full">
          <KitchenMapView
            kitchens={mapSourceKitchens}
            userLocation={userLocation}
            radiusKm={radiusKm}
            onRadiusChange={setRadiusKm}
            onUserLocationChange={handleUserLocationChange}
            onVisibleKitchensChange={handleVisibleKitchensChange}
            fullBleed
          />
        </section>

        <section className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
          <HorizontalScrollSection
            eyebrow="On the map"
            title="Kitchens in view"
            subtitle={`${mapKitchens.length} kitchen${mapKitchens.length === 1 ? '' : 's'} within ${radiusKm} km`}
            isEmpty={mapKitchens.length === 0}
            emptyMessage="No kitchens in this area. Try expanding the radius or clearing your search."
          >
            {mapKitchens.map((kitchen) => (
              <KitchenStorefrontCard
                key={kitchen.id}
                kitchen={kitchen}
                dealLabel={dealLabelsByKitchenId.get(kitchen.id)}
                className={CARD_CLASS}
              />
            ))}
          </HorizontalScrollSection>
        </section>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:space-y-10 lg:px-8 lg:py-8">
      <div id="food-types">
        <FoodTypeMenu selected={selectedFoodType} onSelect={setSelectedFoodType} />
      </div>

      <section id="kitchens" className="scroll-mt-8">
        <HorizontalScrollSection
          eyebrow="Near You"
          title="Kitchen listings"
          subtitle={
            loading
              ? 'Loading kitchens…'
              : `${filteredKitchens.length} kitchen${filteredKitchens.length === 1 ? '' : 's'} within ${radiusKm} km`
          }
          isEmpty={!loading && filteredKitchens.length === 0}
          emptyMessage="No kitchens match your search. Try a different food type or clear your search."
        >
          {filteredKitchens.map((kitchen) => (
            <KitchenStorefrontCard
              key={kitchen.id}
              kitchen={kitchen}
              dealLabel={dealLabelsByKitchenId.get(kitchen.id)}
              className={CARD_CLASS}
            />
          ))}
        </HorizontalScrollSection>
      </section>

      <section id="kitchen-deals" className="scroll-mt-8">
        <HorizontalScrollSection
          eyebrow="Specials"
          title="Kitchens Deals"
          subtitle="Kitchens currently running promotions"
          isEmpty={!loading && dealKitchens.length === 0}
          emptyMessage="No kitchens are running promotions right now. Check back soon."
        >
          {dealKitchens.map((kitchen) => (
            <KitchenStorefrontCard
              key={`deal-${kitchen.id}`}
              kitchen={kitchen}
              dealLabel={dealLabelsByKitchenId.get(kitchen.id) ?? 'Deal'}
              className={CARD_CLASS}
            />
          ))}
        </HorizontalScrollSection>
      </section>
    </main>
  );
}
