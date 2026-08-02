'use client';

import { uploadKitchenPhoto } from '@/lib/kitchen-images-api';
import { ImageIcon, Loader2, Upload } from 'lucide-react';
import Image from 'next/image';
import { useRef, useState } from 'react';

type ImageUploadFieldProps = {
  label: string;
  value: string | null;
  onChange: (url: string | null) => void;
  getToken?: () => Promise<string | null>;
  helperText?: string;
  disabled?: boolean;
  onUploadingChange?: (uploading: boolean) => void;
};

export function ImageUploadField({
  label,
  value,
  onChange,
  getToken,
  helperText,
  disabled = false,
  onUploadingChange,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewError, setPreviewError] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const defaultHelperText = getToken
    ? 'Choose a file to upload, or paste an image URL below.'
    : 'Upload to Cloudinary or S3, then paste the public URL below.';

  const handleFileSelect = async (file: File | undefined) => {
    if (!file || disabled || isUploading) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Please choose an image file.');
      return;
    }

    if (!getToken) {
      setUploadError('File upload is not configured. Paste an image URL instead.');
      return;
    }

    setIsUploading(true);
    onUploadingChange?.(true);
    setUploadError(null);
    setPreviewError(false);

    try {
      const url = await uploadKitchenPhoto(file, getToken);
      onChange(url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setIsUploading(false);
      onUploadingChange?.(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-3">
      <label className="text-xs font-bold uppercase tracking-wide text-neutral-500">
        {label}
      </label>

      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50">
        <div className="relative flex h-40 items-center justify-center bg-neutral-100">
          {isUploading ? (
            <div className="flex flex-col items-center gap-2 text-[#E85D04]">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="text-xs font-medium">Uploading…</span>
            </div>
          ) : value && !previewError ? (
            <Image
              src={value}
              alt="Preview"
              fill
              className="object-cover"
              unoptimized
              onError={() => setPreviewError(true)}
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-neutral-400">
              <ImageIcon className="h-10 w-10" />
              <span className="text-xs font-medium">No image yet</span>
            </div>
          )}
        </div>

        <div className="space-y-3 border-t border-neutral-200 p-4">
          <input
            type="url"
            value={value ?? ''}
            disabled={disabled || isUploading}
            onChange={(event) => {
              setPreviewError(false);
              setUploadError(null);
              onChange(event.target.value.trim() || null);
            }}
            placeholder="https://res.cloudinary.com/.../photo.jpg"
            className="w-full rounded-lg border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-[#E85D04] focus:ring-2 focus:ring-[#E85D04]/20 disabled:opacity-60"
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={disabled || isUploading || !getToken}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-bold uppercase tracking-wide text-neutral-700 transition-colors hover:border-[#E85D04] hover:text-[#E85D04] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isUploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              {isUploading ? 'Uploading…' : 'Choose File'}
            </button>
            <button
              type="button"
              disabled={disabled || isUploading}
              onClick={() => {
                const sample = 'https://images.unsplash.com/photo-1481391319762-47dff72954a0?w=800&q=80';
                setPreviewError(false);
                setUploadError(null);
                onChange(sample);
              }}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-bold uppercase tracking-wide text-neutral-700 transition-colors hover:border-[#E85D04] hover:text-[#E85D04] disabled:opacity-60"
            >
              Use Sample
            </button>
            {value ? (
              <button
                type="button"
                disabled={disabled || isUploading}
                onClick={() => {
                  onChange(null);
                  setPreviewError(false);
                  setUploadError(null);
                }}
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold uppercase tracking-wide text-red-700 disabled:opacity-60"
              >
                Clear
              </button>
            ) : null}
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => void handleFileSelect(event.target.files?.[0])}
          />

          {uploadError ? (
            <p className="text-xs font-medium text-red-600">{uploadError}</p>
          ) : null}

          <p className="text-xs leading-relaxed text-neutral-500">
            {helperText ?? defaultHelperText}
          </p>
        </div>
      </div>
    </div>
  );
}
