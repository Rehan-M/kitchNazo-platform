'use client';

import { MenuEditorPanel } from '@/components/menu-editor-panel';
import {
  createMenuItem,
  deleteMenuItem,
  fetchMenuItems,
  updateMenuItem,
} from '@/lib/menu-api';
import { getKitchenId } from '@/lib/kitchen-auth';
import type { MenuItem, MenuItemInput } from '@/types/menu';
import { useAuth, useUser } from '@clerk/nextjs';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';

function formatPrice(amount: number) {
  return `$${amount.toFixed(2)}`;
}

export function MenuManager() {
  const { getToken } = useAuth();
  const { user } = useUser();
  const kitchenId = getKitchenId(user ?? null);

  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const loadItems = useCallback(async () => {
    if (!kitchenId) {
      setError('No kitchen linked to this account.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await fetchMenuItems(kitchenId, () => getToken());
      setItems(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load menu');
    } finally {
      setLoading(false);
    }
  }, [getToken, kitchenId]);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  const openCreate = () => {
    setEditingItem(null);
    setEditorOpen(true);
  };

  const openEdit = (item: MenuItem) => {
    setEditingItem(item);
    setEditorOpen(true);
  };

  const handleSave = async (input: MenuItemInput) => {
    if (!kitchenId) return;

    setIsSaving(true);
    try {
      if (editingItem) {
        await updateMenuItem(editingItem.id, input, () => getToken());
      } else {
        await createMenuItem(kitchenId, input, () => getToken());
      }
      setEditorOpen(false);
      await loadItems();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (item: MenuItem) => {
    if (!confirm(`Delete "${item.name}"? This removes the photo reference from your menu.`)) {
      return;
    }

    try {
      await deleteMenuItem(item.id, () => getToken());
      await loadItems();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const toggleActive = async (item: MenuItem) => {
    try {
      await updateMenuItem(item.id, { isActive: !item.isActive }, () => getToken());
      await loadItems();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Update failed');
    }
  };

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-neutral-600">
          {items.length} item{items.length === 1 ? '' : 's'} in your live menu
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#E85D04] px-4 py-2.5 text-sm font-bold uppercase tracking-wide text-white"
        >
          <Plus className="h-4 w-4" />
          Add New Item
        </button>
      </div>

      {error ? <p className="text-sm font-medium text-red-600">{error}</p> : null}
      {loading ? <p className="text-sm text-neutral-500">Loading menu…</p> : null}

      {!loading && items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-12 text-center">
          <p className="text-lg font-bold text-neutral-900">Your menu is empty</p>
          <p className="mt-2 text-sm text-neutral-500">
            Add your first item with a photo, description, and category.
          </p>
        </div>
      ) : null}

      {!loading && items.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-neutral-200">
              <thead className="bg-neutral-50">
                <tr>
                  <th className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Item
                  </th>
                  <th className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Category
                  </th>
                  <th className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Price
                  </th>
                  <th className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Status
                  </th>
                  <th className="px-5 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-neutral-50/80">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 overflow-hidden rounded-lg bg-neutral-100">
                          {item.imageUrl ? (
                            <Image
                              src={item.imageUrl}
                              alt={item.name}
                              fill
                              className="object-cover"
                              unoptimized
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[10px] font-bold uppercase text-neutral-400">
                              No img
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-neutral-900">{item.name}</p>
                          <p className="line-clamp-1 text-xs text-neutral-500">{item.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-neutral-600">{item.category}</td>
                    <td className="px-5 py-4 text-sm font-bold text-emerald-700">
                      {formatPrice(item.price)}
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => void toggleActive(item)}
                        className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wide ${
                          item.isActive
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : 'border-red-200 bg-red-50 text-red-800'
                        }`}
                      >
                        {item.isActive ? 'Active' : 'Hidden'}
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          title="Edit item"
                          onClick={() => openEdit(item)}
                          className="rounded-lg border border-neutral-200 p-2 text-neutral-600 hover:border-[#E85D04] hover:text-[#E85D04]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title="Delete item"
                          onClick={() => void handleDelete(item)}
                          className="rounded-lg border border-neutral-200 p-2 text-neutral-600 hover:border-red-400 hover:text-red-600"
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
      ) : null}

      <MenuEditorPanel
        open={editorOpen}
        item={editingItem}
        onClose={() => setEditorOpen(false)}
        onSave={handleSave}
        isSaving={isSaving}
        getToken={() => getToken()}
      />
    </>
  );
}
