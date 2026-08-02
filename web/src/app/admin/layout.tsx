import { AdminSidebar } from '@/components/admin-sidebar';
import { isAdmin } from '@/lib/admin-auth';
import { currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await currentUser();

  if (!user) {
    redirect('/sign-in');
  }

  if (!isAdmin(user)) {
    redirect('/unauthorized');
  }

  return (
    <div className="flex min-h-screen bg-[#F4F1EC]">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white/95 px-6 py-4 backdrop-blur sm:px-8">
          <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">
            Marketplace Governance
          </p>
          <h1 className="text-lg font-extrabold text-neutral-900">Admin Dashboard</h1>
        </header>
        <main className="flex-1 overflow-y-auto px-6 py-6 sm:px-8 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
