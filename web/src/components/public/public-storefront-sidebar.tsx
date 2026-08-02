'use client';

import { FOOD_TYPES } from '@/constants/kitchen-catalog';
import { isAdmin, isAdminDevMode } from '@/lib/admin-auth';
import { useUser } from '@clerk/nextjs';
import {
  Handshake,
  Home,
  LogIn,
  Shield,
  Store,
  Tag,
  UserCircle,
  UtensilsCrossed,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { href: '/', label: 'Home', icon: Home, exact: true },
  { href: '/#kitchens', label: 'Kitchens', icon: Store },
  { href: '/#food-types', label: 'Food Types', icon: UtensilsCrossed },
  { href: '/deals', label: 'Deals', icon: Tag },
  { href: '/account', label: 'Account', icon: UserCircle },
] as const;

function isActive(pathname: string, href: string, exact?: boolean) {
  if (href === '/#kitchens' || href === '/#food-types') {
    return pathname === '/' || pathname.startsWith('/kitchen');
  }

  if (exact) {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function PublicStorefrontSidebar() {
  const pathname = usePathname();
  const { user, isLoaded } = useUser();
  const showAdminLink =
    isAdminDevMode() || (isLoaded && !!user && isAdmin(user));

  return (
    <aside className="sticky top-[65px] flex h-[calc(100vh-65px)] w-16 shrink-0 flex-col border-r border-[#F0E6DE] bg-white lg:w-60">
      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-2 py-4 lg:px-3">
        {NAV_ITEMS.map(({ href, label, icon: Icon, ...rest }) => {
          const exact = 'exact' in rest ? rest.exact : false;
          const active = isActive(pathname, href, exact);

          return (
            <Link
              key={href}
              href={href}
              title={label}
              className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-colors ${
                active
                  ? 'bg-[#E85D04] text-white shadow-sm shadow-[#E85D04]/20'
                  : 'text-neutral-600 hover:bg-[#FFF9F5] hover:text-[#E85D04]'
              }`}
            >
              <Icon className="mx-auto h-5 w-5 shrink-0 lg:mx-0" />
              <span className="hidden lg:inline">{label}</span>
            </Link>
          );
        })}

        <div className="my-3 hidden border-t border-[#F0E6DE] lg:block" />

        <p className="hidden px-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-neutral-400 lg:block">
          Quick picks
        </p>

        <div className="hidden max-h-48 space-y-1 overflow-y-auto lg:block">
          {FOOD_TYPES.filter((type) => type.name !== 'All').map(({ name, icon }) => (
            <Link
              key={name}
              href="/#food-types"
              title={name}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-neutral-600 transition-colors hover:bg-[#FFF9F5] hover:text-[#E85D04]"
            >
              <span aria-hidden>{icon}</span>
              {name}
            </Link>
          ))}
        </div>
      </nav>

      <div className="space-y-2 border-t border-[#F0E6DE] p-3 lg:p-4">
        {showAdminLink ? (
          <Link
            href="/admin/registrations"
            title="Review submitted applications"
            className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-xs font-bold uppercase tracking-wide transition-colors lg:justify-start ${
              pathname.startsWith('/admin')
                ? 'bg-[#E85D04] text-white shadow-sm'
                : 'border border-[#E85D04]/30 bg-[#FFF9F5] text-[#E85D04] hover:border-[#E85D04]/50'
            }`}
          >
            <Shield className="h-4 w-4 shrink-0" />
            <span className="hidden lg:inline">Admin</span>
          </Link>
        ) : null}
        <Link
          href="/apply"
          title="Join as Partner"
          className="flex items-center justify-center gap-2 rounded-xl bg-[#E85D04] px-3 py-3 text-xs font-bold uppercase tracking-wide text-white shadow-sm transition-opacity hover:opacity-90 lg:justify-start"
        >
          <Handshake className="h-4 w-4 shrink-0" />
          <span className="hidden lg:inline">Join as Partner</span>
        </Link>
        <Link
          href={isLoaded && user ? '/account' : '/sign-in?redirect_url=/'}
          title={isLoaded && user ? 'My Account' : 'Sign In'}
          className="flex items-center justify-center gap-2 rounded-xl border border-[#F0E6DE] px-3 py-3 text-xs font-bold text-neutral-700 transition-colors hover:border-[#E85D04]/40 hover:text-[#E85D04] lg:justify-start"
        >
          <LogIn className="h-4 w-4 shrink-0" />
          <span className="hidden lg:inline">
            {isLoaded && user ? 'My Account' : 'Sign In'}
          </span>
        </Link>
      </div>
    </aside>
  );
}
