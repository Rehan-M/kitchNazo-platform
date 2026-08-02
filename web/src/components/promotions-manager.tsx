'use client';

import { PromotionEditorPanel } from '@/components/promotion-editor-panel';
import {
  createPromotion,
  deletePromotion,
  fetchPromotions,
  updatePromotion,
} from '@/lib/promotions-api';
import { getKitchenId } from '@/lib/kitchen-auth';
import type { Promotion, PromotionInput } from '@/types/menu';
import { useAuth, useUser } from '@clerk/nextjs';
import { Megaphone, Pencil, Plus, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';

export function PromotionsManager() {
  const { getToken } = useAuth();
  const { user } = useUser();
  const kitchenId = getKitchenId(user ?? null);

  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const loadPromotions = useCallback(async () => {
    if (!kitchenId) {
      setError('No kitchen linked to this account.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await fetchPromotions(kitchenId, () => getToken());
      setPromotions(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load promotions');
    } finally {
      setLoading(false);
    }
  }, [getToken, kitchenId]);

  useEffect(() => {
    void loadPromotions();
  }, [loadPromotions]);

  const openCreate = () => {
    setEditingPromotion(null);
    setEditorOpen(true);
  };

  const openEdit = (promotion: Promotion) => {
    setEditingPromotion(promotion);
    setEditorOpen(true);
  };

  const handleSave = async (input: PromotionInput) => {
    if (!kitchenId) return;

    setIsSaving(true);
    try {
      if (editingPromotion) {
        await updatePromotion(editingPromotion.id, input, () => getToken());
      } else {
        await createPromotion(kitchenId, input, () => getToken());
      }
      setEditorOpen(false);
      await loadPromotions();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (promotion: Promotion) => {
    if (!confirm(`Delete "${promotion.title}"?`)) return;

    try {
      await deletePromotion(promotion.id, () => getToken());
      await loadPromotions();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const toggleActive = async (promotion: Promotion) => {
    try {
      await updatePromotion(
        promotion.id,
        { isActive: !promotion.isActive },
        () => getToken(),
      );
      await loadPromotions();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Update failed');
    }
  };

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-neutral-600">
          {promotions.length} promotion{promotions.length === 1 ? '' : 's'} configured
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#E85D04] px-4 py-2.5 text-sm font-bold uppercase tracking-wide text-white"
        >
          <Plus className="h-4 w-4" />
          New Promotion
        </button>
      </div>

      {error ? <p className="text-sm font-medium text-red-600">{error}</p> : null}
      {loading ? <p className="text-sm text-neutral-500">Loading promotions…</p> : null}

      {!loading && promotions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-12 text-center">
          <Megaphone className="mx-auto h-10 w-10 text-neutral-300" />
          <p className="mt-4 text-lg font-bold text-neutral-900">No promotions yet</p>
          <p className="mt-2 text-sm text-neutral-500">
            Create a banner to highlight specials on your customer-facing menu.
          </p>
        </div>
      ) : null}

      {!loading && promotions.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {promotions.map((promotion) => (
            <article
              key={promotion.id}
              className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm"
            >
              <div className="relative h-36 bg-neutral-100">
                {promotion.bannerUrl ? (
                  <Image
                    src={promotion.bannerUrl}
                    alt={promotion.title}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs font-bold uppercase text-neutral-400">
                    No banner
                  </div>
                )}
                <span
                  className={`absolute right-3 top-3 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                    promotion.isActive
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-neutral-200 bg-white/90 text-neutral-600'
                  }`}
                >
                  {promotion.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="space-y-3 p-5">
                <div>
                  <h3 className="font-bold text-neutral-900">{promotion.title}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-neutral-600">
                    {promotion.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void toggleActive(promotion)}
                    className="rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-neutral-700 hover:border-[#E85D04] hover:text-[#E85D04]"
                  >
                    {promotion.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(promotion)}
                    className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-neutral-700 hover:border-[#E85D04] hover:text-[#E85D04]"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(promotion)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3 w-3" />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : null}

      <PromotionEditorPanel
        open={editorOpen}
        promotion={editingPromotion}
        onClose={() => setEditorOpen(false)}
        onSave={handleSave}
        isSaving={isSaving}
        getToken={() => getToken()}
      />
    </>
  );
}
