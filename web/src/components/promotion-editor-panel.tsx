'use client';

import { ImageUploadField } from '@/components/image-upload-field';
import type { Promotion, PromotionInput } from '@/types/menu';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';

type PromotionEditorPanelProps = {
  open: boolean;
  promotion: Promotion | null;
  onClose: () => void;
  onSave: (input: PromotionInput) => Promise<void>;
  isSaving: boolean;
  getToken: () => Promise<string | null>;
};

const EMPTY_FORM: PromotionInput = {
  title: '',
  description: '',
  bannerUrl: null,
  isActive: true,
};

export function PromotionEditorPanel({
  open,
  promotion,
  onClose,
  onSave,
  isSaving,
  getToken,
}: PromotionEditorPanelProps) {
  const [form, setForm] = useState<PromotionInput>(EMPTY_FORM);

  useEffect(() => {
    if (promotion) {
      setForm({
        title: promotion.title,
        description: promotion.description,
        bannerUrl: promotion.bannerUrl,
        isActive: promotion.isActive,
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [promotion, open]);

  if (!open) return null;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    await onSave(form);
  };

  return (
    <>
      <button
        type="button"
        aria-label="Close promotion editor"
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
              {promotion ? 'Edit Promotion' : 'New Promotion'}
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
              label="Banner Image"
              value={form.bannerUrl}
              onChange={(bannerUrl) => setForm((prev) => ({ ...prev, bannerUrl }))}
              getToken={getToken}
              disabled={isSaving}
              helperText="Wide banner works best (16:9). Choose a file to upload, or paste a URL."
            />

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wide text-neutral-500">
                Title
              </label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                className="w-full rounded-lg border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-[#E85D04]"
                placeholder="Weekend Special — 15% Off"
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
                placeholder="Tell customers what makes this offer special."
              />
            </div>

            <label className="flex items-center justify-between rounded-xl border border-neutral-200 px-4 py-3">
              <div>
                <p className="text-sm font-bold text-neutral-900">Active promotion</p>
                <p className="text-xs text-neutral-500">Show as a highlight banner on your menu</p>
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
              disabled={isSaving}
              className="w-full rounded-xl bg-[#E85D04] px-4 py-3 text-sm font-bold uppercase tracking-wide text-white disabled:opacity-60"
            >
              {isSaving ? 'Saving…' : promotion ? 'Save Changes' : 'Create Promotion'}
            </button>
          </div>
        </form>
      </aside>
    </>
  );
}
