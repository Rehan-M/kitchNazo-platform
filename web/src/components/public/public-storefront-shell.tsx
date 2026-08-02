'use client';

import { PublicStorefrontSidebar } from '@/components/public/public-storefront-sidebar';
import { StorefrontHeader } from '@/components/public/storefront-header';
import { StorefrontUiProvider } from '@/lib/storefront-ui-context';

export function PublicStorefrontShell({ children }: { children: React.ReactNode }) {
  return (
    <StorefrontUiProvider>
      <div className="flex min-h-screen flex-col bg-[#FFF9F5]">
        <StorefrontHeader />
        <div className="flex min-h-0 flex-1">
          <PublicStorefrontSidebar />
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      </div>
    </StorefrontUiProvider>
  );
}
