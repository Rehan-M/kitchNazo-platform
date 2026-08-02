'use client';

import { updateKitchenImages } from '@/lib/kitchen-images-api';
import { Loader2, Star, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

type KitchenPhotoGalleryProps = {
  kitchenId: string;
  images: string[];
  mainImageUrl: string | null;
  onChange: (images: string[], mainImageUrl: string | null) => void;
  getToken: () => Promise<string | null>;
};

export function KitchenPhotoGallery({
  kitchenId,
  images,
  mainImageUrl,
  onChange,
  getToken,
}: KitchenPhotoGalleryProps) {
  const [busyUrl, setBusyUrl] = useState<string | null>(null);

  const persist = async (nextImages: string[], nextMain: string | null) => {
    await updateKitchenImages(kitchenId, nextImages, nextMain, getToken);
    onChange(nextImages, nextMain);
  };

  const handleSetMain = async (url: string) => {
    setBusyUrl(url);
    try {
      await persist(images, url);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to set main image');
    } finally {
      setBusyUrl(null);
    }
  };

  const handleDelete = async (url: string) => {
    if (!confirm('Remove this photo from your kitchen gallery?')) return;

    const nextImages = images.filter((image) => image !== url);
    const nextMain = mainImageUrl === url ? nextImages[0] ?? null : mainImageUrl;

    setBusyUrl(url);
    try {
      await persist(nextImages, nextMain);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete image');
    } finally {
      setBusyUrl(null);
    }
  };

  if (images.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-12 text-center">
        <p className="text-lg font-bold text-neutral-900">No photos yet</p>
        <p className="mt-2 text-sm text-neutral-500">
          Upload your first kitchen photo — customers will see it on the mobile app.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {images.map((url) => {
        const isMain = mainImageUrl === url;
        const isBusy = busyUrl === url;

        return (
          <article
            key={url}
            className={`group relative overflow-hidden rounded-xl border bg-white shadow-sm ${
              isMain ? 'border-[#E85D04] ring-2 ring-[#E85D04]/30' : 'border-neutral-200'
            }`}
          >
            <div className="relative aspect-[4/3] bg-neutral-100">
              <Image src={url} alt="Kitchen photo" fill className="object-cover" unoptimized />

              {isMain ? (
                <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#E85D04] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow">
                  <Star className="h-3 w-3 fill-current" />
                  Hero
                </span>
              ) : null}

              {isBusy ? (
                <div className="absolute inset-0 flex items-center justify-center bg-white/70">
                  <Loader2 className="h-6 w-6 animate-spin text-[#E85D04]" />
                </div>
              ) : null}
            </div>

            <div className="flex items-center gap-2 p-3">
              {!isMain ? (
                <button
                  type="button"
                  disabled={Boolean(busyUrl)}
                  onClick={() => void handleSetMain(url)}
                  className="flex-1 rounded-lg border border-neutral-200 px-2 py-2 text-[10px] font-bold uppercase tracking-wide text-neutral-700 transition-colors hover:border-[#E85D04] hover:text-[#E85D04] disabled:opacity-50"
                >
                  Set as Main
                </button>
              ) : (
                <span className="flex-1 text-center text-[10px] font-bold uppercase tracking-wide text-[#E85D04]">
                  Main Image
                </span>
              )}

              <button
                type="button"
                title="Delete photo"
                disabled={Boolean(busyUrl)}
                onClick={() => void handleDelete(url)}
                className="rounded-lg border border-red-200 p-2 text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
