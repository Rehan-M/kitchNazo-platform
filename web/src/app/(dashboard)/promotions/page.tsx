import { PromotionsManager } from '@/components/promotions-manager';

export default function PromotionsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">
          Command Center
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">
          Promotions
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Create highlight banners that appear at the top of your menu in the customer app.
        </p>
      </div>

      <PromotionsManager />
    </div>
  );
}
