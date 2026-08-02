import { MenuManager } from '@/components/menu-manager';

export default function MenuPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">
          Command Center
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">
          Menu Management
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Add photos, categories, and pricing. Your customers see changes instantly on the app.
        </p>
      </div>

      <MenuManager />
    </div>
  );
}
