'use client';

import { KitchenOpenStatusToggle } from '@/components/kitchen-open-status-toggle';
import { getKitchenId } from '@/lib/kitchen-auth';
import { useUser } from '@clerk/nextjs';

export function DashboardKitchenStatusBar() {
  const { user } = useUser();
  const kitchenId = getKitchenId(user ?? null);

  if (!kitchenId) {
    return null;
  }

  return <KitchenOpenStatusToggle kitchenId={kitchenId} />;
}
