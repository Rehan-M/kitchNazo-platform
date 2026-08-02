'use client';

import { useDashboardStore } from '@/store/use-dashboard-store';
import { Pencil, Trash2 } from 'lucide-react';

function formatPrice(amount: number) {
  return `$${amount.toFixed(2)}`;
}

export function MenuTable() {
  const menuItems = useDashboardStore((state) => state.menuItems);
  const toggleMenuStock = useDashboardStore((state) => state.toggleMenuStock);
  const deleteMenuItem = useDashboardStore((state) => state.deleteMenuItem);

  if (menuItems.length === 0) {
    return (
      <div className="rounded-xl border border-neutral-200 bg-white p-10 text-center">
        <p className="text-lg font-bold text-neutral-900">No menu items yet</p>
        <p className="mt-2 text-sm text-neutral-500">
          Add items to your kitchen menu to manage availability here.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-neutral-200">
          <thead className="bg-neutral-50">
            <tr>
              <th className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">
                Item Name
              </th>
              <th className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">
                Category
              </th>
              <th className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">
                Price
              </th>
              <th className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">
                Stock Status
              </th>
              <th className="px-5 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-neutral-500">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {menuItems.map((item) => (
              <tr key={item.id} className="hover:bg-neutral-50/80">
                <td className="px-5 py-4">
                  <p className="font-semibold text-neutral-900">{item.name}</p>
                </td>
                <td className="px-5 py-4 text-sm text-neutral-600">
                  {item.category}
                </td>
                <td className="px-5 py-4 text-sm font-bold text-emerald-700">
                  {formatPrice(item.price)}
                </td>
                <td className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() => toggleMenuStock(item.id)}
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wide transition-colors ${
                      item.inStock
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        : 'border-red-200 bg-red-50 text-red-800 hover:bg-red-100'
                    }`}
                  >
                    {item.inStock ? 'In Stock' : 'Sold Out'}
                  </button>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      title="Edit item"
                      className="rounded-lg border border-neutral-200 p-2 text-neutral-600 transition-colors hover:border-[#E85D04] hover:text-[#E85D04]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      title="Delete item"
                      onClick={() => deleteMenuItem(item.id)}
                      className="rounded-lg border border-neutral-200 p-2 text-neutral-600 transition-colors hover:border-red-400 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
