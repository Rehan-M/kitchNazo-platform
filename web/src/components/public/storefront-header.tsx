'use client';

import { BrandLogo } from '@/components/brand-logo';
import { useCartStore } from '@/store/useCartStore';
import { useStorefrontUi } from '@/lib/storefront-ui-context';
import { useAuth, useClerk } from '@clerk/nextjs';
import {
  List,
  LogIn,
  LogOut,
  MapPinned,
  MapPin,
  Search,
  ShoppingCart,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export function StorefrontHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();
  const { signOut } = useClerk();
  const {
    searchQuery,
    setSearchQuery,
    viewMode,
    setViewMode,
    userLocationLabel,
    showMapToggle,
  } = useStorefrontUi();

  const items = useCartStore((state) => state.items);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const [signingOut, setSigningOut] = useState(false);

  const isHome = pathname === '/';

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut({ redirectUrl: '/' });
    } finally {
      setSigningOut(false);
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (!isHome) {
      router.push('/');
    }
  };

  const handleViewModeChange = () => {
    if (!isHome) {
      router.push('/');
      setViewMode(viewMode === 'list' ? 'map' : 'list');
      return;
    }
    setViewMode(viewMode === 'list' ? 'map' : 'list');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#F0E6DE] bg-white/95 shadow-sm backdrop-blur-md">
      <div className="flex w-full items-center gap-3 px-3 py-3 sm:gap-4 sm:px-4 lg:px-5 lg:py-3.5">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <BrandLogo variant="full" size="lg" priority />
        </Link>

        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => handleSearchChange(event.target.value)}
            placeholder="Search kitchens, cuisines, or dishes…"
            className="w-full rounded-xl border border-[#F0E6DE] bg-[#FFF9F5] py-2.5 pl-10 pr-4 text-sm text-[#1A1A1A] outline-none transition-colors placeholder:text-neutral-400 focus:border-[#E85D04] focus:ring-2 focus:ring-[#E85D04]/15"
            aria-label="Search kitchens"
          />
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
          <div
            className="hidden max-w-[180px] items-center gap-1.5 truncate rounded-xl border border-[#F0E6DE] bg-[#FFF9F5] px-3 py-2 text-xs font-medium text-neutral-600 sm:inline-flex md:max-w-[220px]"
            title={
              isLoaded && isSignedIn
                ? userLocationLabel
                : 'Sign in to save your delivery address'
            }
          >
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#E85D04]" />
            <span className="truncate">
              {isLoaded && isSignedIn ? userLocationLabel : 'Add address'}
            </span>
          </div>

          {(showMapToggle || isHome) && (
            <button
              type="button"
              onClick={handleViewModeChange}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#F0E6DE] bg-white px-3 py-2 text-xs font-bold text-neutral-700 transition-colors hover:border-[#E85D04]/40 hover:text-[#E85D04]"
            >
              {viewMode === 'list' ? (
                <>
                  <MapPinned className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">Map view</span>
                </>
              ) : (
                <>
                  <List className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">List view</span>
                </>
              )}
            </button>
          )}

          {isLoaded && isSignedIn ? (
            <button
              type="button"
              onClick={() => void handleSignOut()}
              disabled={signingOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#F0E6DE] bg-white px-3 py-2 text-xs font-bold text-neutral-700 transition-colors hover:border-[#E85D04]/40 hover:text-[#E85D04] disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {signingOut ? 'Signing out…' : 'Log out'}
              </span>
            </button>
          ) : (
            <Link
              href="/sign-in?redirect_url=/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#E85D04] px-3 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Log in</span>
            </Link>
          )}

          <Link
            href="/account"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#F0E6DE] bg-white text-neutral-700 transition-colors hover:border-[#E85D04]/40 hover:text-[#E85D04]"
            aria-label={`Cart${itemCount > 0 ? `, ${itemCount} items` : ''}`}
            title="Cart"
          >
            <ShoppingCart className="h-4 w-4" />
            {itemCount > 0 ? (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E85D04] px-1 text-[10px] font-bold text-white">
                {itemCount > 99 ? '99+' : itemCount}
              </span>
            ) : null}
          </Link>
        </div>
      </div>
    </header>
  );
}

/** Reverse-geocode lat/lng into a short address label. */
export function useDeliveryAddressLabel(coords: {
  lat: number;
  lng: number;
}): string {
  const [label, setLabel] = useState('Hamilton, ON');

  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey) return;

    let cancelled = false;

    const run = async () => {
      try {
        const url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
        url.searchParams.set('latlng', `${coords.lat},${coords.lng}`);
        url.searchParams.set('key', apiKey);

        const response = await fetch(url.toString());
        if (!response.ok) return;

        const data = (await response.json()) as {
          status: string;
          results?: Array<{
            formatted_address?: string;
            address_components?: Array<{ long_name: string; types: string[] }>;
          }>;
        };

        if (cancelled || data.status !== 'OK' || !data.results?.[0]) return;

        const result = data.results[0];
        const components = result.address_components ?? [];
        const city =
          components.find((c) => c.types.includes('locality'))?.long_name ??
          components.find((c) => c.types.includes('sublocality'))?.long_name;
        const region = components.find((c) =>
          c.types.includes('administrative_area_level_1'),
        )?.long_name;

        if (city && region) {
          setLabel(`${city}, ${region}`);
          return;
        }

        if (result.formatted_address) {
          setLabel(result.formatted_address.split(',').slice(0, 2).join(',').trim());
        }
      } catch {
        // Keep default Hamilton label.
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [coords.lat, coords.lng]);

  return label;
}
