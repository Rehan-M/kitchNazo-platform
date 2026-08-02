'use client';

import { KitchenOpenStatusToggle } from '@/components/kitchen-open-status-toggle';
import { getKitchenId } from '@/lib/kitchen-auth';
import { useUser } from '@clerk/nextjs';
import Link from 'next/link';
import { ClipboardList, Megaphone, Tag, UtensilsCrossed } from 'lucide-react';

const QUICK_LINKS = [
  {
    href: '/orders',
    label: 'Orders',
    description: 'View and manage incoming pickup orders',
    icon: ClipboardList,
  },
  {
    href: '/menu',
    label: 'Menu',
    description: 'Update items, photos, and pricing',
    icon: UtensilsCrossed,
  },
  {
    href: '/promotions',
    label: 'Promotions',
    description: 'Run banners and special offers',
    icon: Megaphone,
  },
  {
    href: '/dashboard/deals',
    label: 'Deals',
    description: 'Create limited-time deals for customers',
    icon: Tag,
  },
] as const;

export default function MyKitchenPage() {
  const { user } = useUser();
  const kitchenId = getKitchenId(user ?? null);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">
          My Kitchen
        </p>
        <h1 className="text-2xl font-extrabold text-neutral-900">Kitchen Command Center</h1>
        <p className="mt-2 max-w-2xl text-sm text-neutral-600">
          Manage your menu, orders, and promotions from one place.
        </p>
      </div>

      {kitchenId ? <KitchenOpenStatusToggle kitchenId={kitchenId} variant="hero" /> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        {QUICK_LINKS.map(({ href, label, description, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm transition-colors hover:border-[#E85D04]"
          >
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[#FFF9F5] text-[#E85D04]">
              <Icon className="h-5 w-5" />
            </div>
            <p className="font-bold text-neutral-900">{label}</p>
            <p className="mt-1 text-sm text-neutral-600">{description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
