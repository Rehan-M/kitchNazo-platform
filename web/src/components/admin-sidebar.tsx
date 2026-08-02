'use client';

import { BrandLogo } from '@/components/brand-logo';
import { UserButton } from '@clerk/nextjs';
import {
  Building2,
  ClipboardList,
  LayoutDashboard,
  UserCheck,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const ADMIN_NAV_ITEMS = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/admin/registrations', label: 'Registrations', icon: UserCheck },
  { href: '/admin/entities', label: 'Entities', icon: Users },
] as const;

const KITCHEN_LINK = {
  href: '/orders',
  label: 'Kitchen Dashboard',
  icon: ClipboardList,
} as const;

export function AdminSidebar() {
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
            <p className="mt-1 truncate text-sm font-semibold text-white">Admin Console</p>
          </div>
        </div>
      </div>

      <div className="hidden border-b border-neutral-800 px-5 py-3 lg:block">
        <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
          Admin
        </p>
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-2 py-4 lg:px-3">
        {ADMIN_NAV_ITEMS.map(({ href, label, icon: Icon, exact = false }) => {
          const isActive = exact
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`);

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

        <div className="my-3 hidden border-t border-neutral-800 lg:block" />

        <Link
          href={KITCHEN_LINK.href}
          title={KITCHEN_LINK.label}
          className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold text-neutral-400 transition-colors hover:bg-neutral-900 hover:text-white"
        >
          <Building2 className="mx-auto h-5 w-5 shrink-0 lg:mx-0" />
          <span className="hidden lg:inline">{KITCHEN_LINK.label}</span>
        </Link>
      </nav>

      <div className="border-t border-neutral-800 p-3 lg:p-4">
        <div className="flex items-center justify-center lg:justify-start lg:gap-3">
          <UserButton />
          <span className="hidden text-xs font-medium text-neutral-400 lg:inline">
            Admin account
          </span>
        </div>
      </div>
    </aside>
  );
}
