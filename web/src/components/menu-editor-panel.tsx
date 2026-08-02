'use client';

import { ImageUploadField } from '@/components/image-upload-field';
import type { MenuItem, MenuItemInput } from '@/types/menu';
import { MENU_CATEGORIES } from '@/types/menu';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';

type MenuEditorPanelProps = {
  open: boolean;
  item: MenuItem | null;
  onClose: () => void;
  onSave: (input: MenuItemInput) => Promise<void>;
  isSaving: boolean;
  getToken: () => Promise<string | null>;
};

const EMPTY_FORM: MenuItemInput = {
  name: '',
  description: '',
  price: 0,
  category: 'Specials',
  imageUrl: null,
  isActive: true,
};

export function MenuEditorPanel({
  open,
  item,
  onClose,
  onSave,
  isSaving,
  getToken,
}: MenuEditorPanelProps) {
  const [form, setForm] = useState<MenuItemInput>(EMPTY_FORM);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  useEffect(() => {
    if (item) {
      setForm({
        name: item.name,
        description: item.description,
        price: item.price,
        category: item.category,
        imageUrl: item.imageUrl,
        isActive: item.isActive,
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [item, open]);

  if (!open) return null;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    await onSave(form);
  };

  return (
    <>
      <button
        type="button"
        aria-label="Close menu editor"
        className="fixed inset-0 z-40 bg-neutral-950/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <aside className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-neutral-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">
              Command Center
            </p>
            <h2 className="text-xl font-extrabold text-neutral-900">
              {item ? 'Edit Menu Item' : 'Add Menu Item'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-neutral-200 p-2 text-neutral-600 hover:text-neutral-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
            <ImageUploadField
              label="Item Photo"
              value={form.imageUrl}
              onChange={(imageUrl) => setForm((prev) => ({ ...prev, imageUrl }))}
              getToken={getToken}
              disabled={isSaving}
              onUploadingChange={setIsUploadingImage}
            />

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wide text-neutral-500">
                Name
              </label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full rounded-lg border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-[#E85D04]"
                placeholder="Signature Chocolate Box"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wide text-neutral-500">
                Description
              </label>
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                className="w-full rounded-lg border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-[#E85D04]"
                placeholder="Describe ingredients, portion size, and highlights."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wide text-neutral-500">
                  Price
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, price: Number(e.target.value) }))
                  }
                  className="w-full rounded-lg border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-[#E85D04]"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wide text-neutral-500">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                  className="w-full rounded-lg border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-[#E85D04]"
                >
                  {MENU_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="flex items-center justify-between rounded-xl border border-neutral-200 px-4 py-3">
              <div>
                <p className="text-sm font-bold text-neutral-900">Active on menu</p>
                <p className="text-xs text-neutral-500">Customers can see and order this item</p>
              </div>
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm((prev) => ({ ...prev, isActive: e.target.checked }))}
                className="h-5 w-5 accent-[#E85D04]"
              />
            </label>
          </div>

          <div className="border-t border-neutral-200 px-6 py-4">
            <button
              type="submit"
              disabled={isSaving || isUploadingImage}
              className="w-full rounded-xl bg-[#E85D04] px-4 py-3 text-sm font-bold uppercase tracking-wide text-white disabled:opacity-60"
            >
              {isSaving ? 'Saving…' : isUploadingImage ? 'Uploading photo…' : item ? 'Save Changes' : 'Add Item'}
            </button>
          </div>
        </form>
      </aside>
    </>
  );
}
