'use client';

import { KitchenPhotoGallery } from '@/components/kitchen-photo-gallery';
import { KitchenPhotoUpload } from '@/components/kitchen-photo-upload';
import {
  fetchKitchenImages,
  updateKitchenImages,
} from '@/lib/kitchen-images-api';
import { getKitchenId } from '@/lib/kitchen-auth';
import { useAuth, useUser } from '@clerk/nextjs';
import { Camera } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

export default function KitchenPhotosPage() {
  const { getToken } = useAuth();
  const { user } = useUser();
  const kitchenId = getKitchenId(user ?? null);

  const [images, setImages] = useState<string[]>([]);
  const [mainImageUrl, setMainImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadImages = useCallback(async () => {
    if (!kitchenId) {
      setError('No kitchen linked to this account.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const profile = await fetchKitchenImages(kitchenId, () => getToken());
      setImages(profile?.kitchenImages ?? []);
      setMainImageUrl(profile?.mainImageUrl ?? null);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load photos');
    } finally {
      setLoading(false);
    }
  }, [getToken, kitchenId]);

  useEffect(() => {
    void loadImages();
  }, [loadImages]);

  const handleUploaded = async (url: string) => {
    if (!kitchenId || images.includes(url)) return;

    setIsAdding(true);
    try {
      const nextImages = [...images, url];
      const nextMain = mainImageUrl ?? url;
      const profile = await updateKitchenImages(
        kitchenId,
        nextImages,
        nextMain,
        () => getToken(),
      );
      setImages(profile.kitchenImages);
      setMainImageUrl(profile.mainImageUrl);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to save photo');
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">
            Command Center
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">
            Kitchen Photos
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Manage hero and gallery images shown on the customer mobile app.
          </p>
        </div>
        <Link
          href="/settings"
          className="text-sm font-semibold text-[#E85D04] hover:underline"
        >
          ← Back to Settings
        </Link>
      </div>

      {error ? <p className="text-sm font-medium text-red-600">{error}</p> : null}
      {loading ? <p className="text-sm text-neutral-500">Loading gallery…</p> : null}

      {!loading && kitchenId ? (
        <>
          <KitchenPhotoUpload
            onUploaded={handleUploaded}
            getToken={() => getToken()}
            disabled={isAdding}
          />

          <section className="space-y-4">
            <div className="flex items-center gap-2 text-neutral-700">
              <Camera className="h-5 w-5 text-[#E85D04]" />
              <h2 className="text-sm font-bold uppercase tracking-wide">Photo Gallery</h2>
              <span className="text-xs text-neutral-500">({images.length} photos)</span>
            </div>

            <KitchenPhotoGallery
              kitchenId={kitchenId}
              images={images}
              mainImageUrl={mainImageUrl}
              getToken={() => getToken()}
              onChange={(nextImages, nextMain) => {
                setImages(nextImages);
                setMainImageUrl(nextMain);
              }}
            />
          </section>
        </>
      ) : null}
    </div>
  );
}
