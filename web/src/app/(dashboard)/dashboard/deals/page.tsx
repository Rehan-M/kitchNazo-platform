export default function KitchenDealsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">
          Deals
        </p>
        <h1 className="text-2xl font-extrabold text-neutral-900">Kitchen Deals</h1>
        <p className="mt-2 max-w-2xl text-sm text-neutral-600">
          Create and manage limited-time deals for your customers. This section will
          connect to your promotions engine soon.
        </p>
      </div>

      <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-12 text-center">
        <p className="text-lg font-bold text-neutral-900">No deals yet</p>
        <p className="mt-2 text-sm text-neutral-500">
          Use Promotions for now to highlight specials on your menu.
        </p>
      </div>
    </div>
  );
}
