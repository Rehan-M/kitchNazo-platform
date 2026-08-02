import { DashboardKitchenStatusBar } from '@/components/dashboard-kitchen-status-bar';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { isAdmin } from '@/lib/admin-auth';
import {
  getKitchenId,
  getKitchenName,
  isKitchenStaff,
} from '@/lib/kitchen-auth';
import { currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await currentUser();

  if (!user) {
    redirect('/sign-in');
  }

  if (!isKitchenStaff(user)) {
    redirect('/unauthorized');
  }

  const kitchenName = getKitchenName(user);
  const kitchenId = getKitchenId(user);

  return (
    <div className="flex min-h-screen bg-[#F4F1EC]">
      <DashboardSidebar kitchenName={kitchenName} showAdminLink={isAdmin(user)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white/95 px-6 py-4 backdrop-blur sm:px-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">
                Command Center
              </p>
              <p className="text-sm text-neutral-500">
                Kitchen ID:{' '}
                <span className="font-mono font-semibold text-neutral-800">
                  {kitchenId ?? 'not configured'}
                </span>
              </p>
            </div>
            <DashboardKitchenStatusBar />
          </div>
        </header>
        <main className="flex-1 overflow-y-auto px-6 py-6 sm:px-8 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
