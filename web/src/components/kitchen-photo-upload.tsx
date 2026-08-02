'use client';

import { uploadKitchenPhoto } from '@/lib/kitchen-images-api';
import { ImageIcon, Loader2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';

type KitchenPhotoUploadProps = {
  onUploaded: (url: string) => void;
  getToken: () => Promise<string | null>;
  disabled?: boolean;
};

export function KitchenPhotoUpload({ onUploaded, getToken, disabled }: KitchenPhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manualUrl, setManualUrl] = useState('');

  const handleFileSelect = async (file: File | undefined) => {
    if (!file || disabled || isUploading) return;

    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.');
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      const url = await uploadKitchenPhoto(file, getToken);
      onUploaded(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleManualAdd = () => {
    const url = manualUrl.trim();
    if (!url) return;
    onUploaded(url);
    setManualUrl('');
    setError(null);
  };

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2 text-[#E85D04]">
        <Upload className="h-5 w-5" />
        <h2 className="text-sm font-bold uppercase tracking-wide">Upload Photos</h2>
      </div>

      <button
        type="button"
        disabled={disabled || isUploading}
        onClick={() => inputRef.current?.click()}
        className="flex w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-neutral-200 bg-neutral-50 px-6 py-10 transition-colors hover:border-[#E85D04] hover:bg-[#FFF9F5] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isUploading ? (
          <>
            <Loader2 className="h-8 w-8 animate-spin text-[#E85D04]" />
            <span className="text-sm font-semibold text-neutral-700">Uploading photo…</span>
          </>
        ) : (
          <>
            <ImageIcon className="h-8 w-8 text-neutral-400" />
            <span className="text-sm font-semibold text-neutral-700">
              Click to upload a kitchen photo
            </span>
            <span className="text-xs text-neutral-500">
              JPG, PNG, or WebP — saved to your kitchen gallery
            </span>
          </>
        )}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => void handleFileSelect(event.target.files?.[0])}
      />

      <div className="mt-4 space-y-2">
        <label className="text-xs font-bold uppercase tracking-wide text-neutral-500">
          Or paste image URL
        </label>
        <div className="flex gap-2">
          <input
            type="url"
            value={manualUrl}
            onChange={(event) => setManualUrl(event.target.value)}
            placeholder="https://res.cloudinary.com/.../kitchen.jpg"
            className="flex-1 rounded-lg border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-[#E85D04]"
          />
          <button
            type="button"
            onClick={handleManualAdd}
            disabled={!manualUrl.trim() || disabled || isUploading}
            className="rounded-lg bg-[#E85D04] px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-white disabled:opacity-50"
          >
            Add
          </button>
        </div>
      </div>

      {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
