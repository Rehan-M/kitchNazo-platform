'use client';

import { BrandLogo } from '@/components/brand-logo';
import { UserButton } from '@clerk/nextjs';
import {
  Camera,
  ClipboardList,
  Home,
  Archive,
  Megaphone,
  Settings,
  Shield,
  Tag,
  Utensils,
  UtensilsCrossed,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

type DashboardSidebarProps = {
  kitchenName: string;
  showAdminLink?: boolean;
};

const NAV_ITEMS: {
  href: string;
  label: string;
  icon: typeof Home;
  exact?: boolean;
}[] = [
  { href: '/', label: 'Home', icon: Home, exact: true },
  { href: '/dashboard', label: 'My Kitchen', icon: Utensils, exact: true },
  { href: '/dashboard/deals', label: 'Deals', icon: Tag },
  { href: '/orders', label: 'Orders', icon: ClipboardList },
  { href: '/kitchen/archives', label: 'Archives', icon: Archive },
  { href: '/menu', label: 'Menu', icon: UtensilsCrossed },
  { href: '/promotions', label: 'Promotions', icon: Megaphone },
  { href: '/settings/photos', label: 'Photos', icon: Camera },
  { href: '/settings', label: 'Settings', icon: Settings },
];

function isNavItemActive(
  pathname: string,
  href: string,
  exact?: boolean,
): boolean {
  if (exact) {
    return pathname === href;
  }

  if (href === '/settings') {
    return pathname === '/settings';
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DashboardSidebar({ kitchenName, showAdminLink = false }: DashboardSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 flex h-screen w-16 flex-col border-r border-neutral-800 bg-neutral-950 text-white md:w-16 lg:w-64">
      <div className="border-b border-neutral-800 px-3 py-5 lg:px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-0.5 lg:hidden">
            <BrandLogo size="sm" />
          </div>
          <div className="hidden min-w-0 lg:block">
            <BrandLogo variant="full" size="md" className="max-w-[180px]" />
            <p className="mt-1 truncate text-sm font-semibold text-white">{kitchenName}</p>
          </div>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-2 py-4 lg:px-3">
        {NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
          const isActive = isNavItemActive(pathname, href, exact);

          return (
            <Link
              key={href}
              href={href}
              title={label}
              className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-[#E85D04] text-white'
                  : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
              }`}
            >
              <Icon className="mx-auto h-5 w-5 shrink-0 lg:mx-0" />
              <span className="hidden lg:inline">{label}</span>
            </Link>
          );
        })}

        {showAdminLink ? (
          <>
            <div className="my-3 hidden border-t border-neutral-800 lg:block" />
            <p className="hidden px-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-neutral-500 lg:block">
              Admin
            </p>
            <Link
              href="/admin"
              title="Admin Dashboard"
              className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold transition-colors ${
                pathname.startsWith('/admin')
                  ? 'bg-[#E85D04] text-white'
                  : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
              }`}
            >
              <Shield className="mx-auto h-5 w-5 shrink-0 lg:mx-0" />
              <span className="hidden lg:inline">Admin Dashboard</span>
            </Link>
          </>
        ) : null}
      </nav>

      <div className="border-t border-neutral-800 p-3 lg:p-4">
        <div className="flex items-center justify-center lg:justify-start lg:gap-3">
          <UserButton />
          <span className="hidden text-xs font-medium text-neutral-400 lg:inline">
            Staff account
          </span>
        </div>
      </div>
    </aside>
  );
}
