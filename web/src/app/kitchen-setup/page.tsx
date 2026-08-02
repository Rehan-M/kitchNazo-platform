'use client';

import {
  Field,
  FormSection,
  inputClass,
} from '@/components/apply-form-shared';
import { getKitchenId, getKitchenName } from '@/lib/kitchen-auth';
import {
  CUISINE_TYPES,
  submitKitchenSetup,
} from '@/lib/kitchen-setup-api';
import { useAuth, useUser } from '@clerk/nextjs';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

const IMAGE_ACCEPT = 'image/png, image/jpeg, image/webp';

function FileUploadField({
  label,
  hint,
  file,
  disabled,
  inputRef,
  onSelect,
}: {
  label: string;
  hint: string;
  file: File | null;
  disabled?: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onSelect: (file: File | null) => void;
}) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold text-slate-800">{label}</p>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          className="rounded-xl border border-dashed border-[#E85D04]/50 bg-[#FFF1E8] px-4 py-2.5 text-sm font-semibold text-[#E85D04] transition-colors hover:border-[#E85D04] hover:bg-[#FFE4D1] disabled:opacity-60"
        >
          Upload
        </button>
        <span className="text-xs text-slate-500">{file ? file.name : hint}</span>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_ACCEPT}
        className="sr-only"
        onChange={(event) => onSelect(event.target.files?.[0] ?? null)}
      />
    </div>
  );
}

export default function KitchenSetupPage() {
  const router = useRouter();
  const { getToken } = useAuth();
  const { isLoaded, isSignedIn, user } = useUser();
  const logoInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  const [cuisineType, setCuisineType] = useState('');
  const [menuDraft, setMenuDraft] = useState('');
  const [promotionsDraft, setPromotionsDraft] = useState('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!isLoaded) {
    return <p className="text-sm text-neutral-500">Loading…</p>;
  }

  if (!isSignedIn) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-extrabold text-neutral-900">
          Sign in to finish kitchen setup
        </h1>
        <p className="mt-3 text-sm text-neutral-600">
          This page is for approved kitchen owners. Sign in with the account you
          used to apply.
        </p>
        <Link
          href="/sign-in?redirect_url=/kitchen-setup"
          className="mt-6 inline-block rounded-xl bg-[#E85D04] px-5 py-3 text-sm font-bold uppercase tracking-wide text-white"
        >
          Sign In
        </Link>
      </div>
    );
  }

  const kitchenId = getKitchenId(user);
  const kitchenName = getKitchenName(user);
  const role = (user.publicMetadata as { role?: string } | undefined)?.role;

  if (role !== 'kitchen_owner' && role !== 'kitchen_staff') {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
        <h1 className="text-xl font-extrabold text-amber-900">
          Kitchen not approved yet
        </h1>
        <p className="mt-3 text-sm text-amber-800">
          Storefront setup unlocks after an admin approves your application.
          You&apos;ll receive an email with this link once you&apos;re approved.
        </p>
        <Link
          href="/apply/kitchen-owner"
          className="mt-6 inline-block rounded-xl bg-[#E85D04] px-5 py-3 text-sm font-bold text-white"
        >
          View Application
        </Link>
      </div>
    );
  }

  if (!kitchenId) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <h1 className="text-xl font-extrabold text-red-900">
          Missing kitchen assignment
        </h1>
        <p className="mt-3 text-sm text-red-800">
          Your account is approved but no kitchen id was found. Contact support
          or try signing out and back in.
        </p>
      </div>
    );
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!cuisineType) {
      setError('Please select a cuisine type.');
      return;
    }

    const menuStructure = menuDraft
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const activePromotions = promotionsDraft
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    setIsSubmitting(true);

    try {
      await submitKitchenSetup(
        {
          kitchenId,
          cuisineType,
          menuStructure,
          activePromotions,
          logoFile,
          bannerFile,
        },
        () => getToken(),
      );
      setSuccess(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Setup failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
        <h1 className="text-xl font-extrabold text-emerald-900">
          Storefront setup saved
        </h1>
        <p className="mt-3 text-sm text-emerald-800">
          {kitchenName ?? 'Your kitchen'} storefront details are saved. You can
          manage your menu and open for orders from the kitchen dashboard.
        </p>
        <Link
          href="/orders"
          className="mt-6 inline-block rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white"
        >
          Open Kitchen Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">
        Post-approval setup
      </p>
      <h1 className="mt-2 text-2xl font-extrabold text-neutral-900">
        Finish your kitchen storefront
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        {kitchenName
          ? `Complete branding and launch details for ${kitchenName}.`
          : 'Complete branding and launch details for your kitchen.'}
      </p>

      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="mt-8 space-y-6 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <FormSection title="Brand Assets">
          <FileUploadField
            label="Kitchen Logo"
            hint="PNG, JPEG, or WebP"
            file={logoFile}
            disabled={isSubmitting}
            inputRef={logoInputRef}
            onSelect={setLogoFile}
          />
          <FileUploadField
            label="Storefront Banner"
            hint="PNG, JPEG, or WebP"
            file={bannerFile}
            disabled={isSubmitting}
            inputRef={bannerInputRef}
            onSelect={setBannerFile}
          />
        </FormSection>

        <FormSection title="Cuisine Type">
          <Field label="Primary cuisine" required>
            <select
              required
              value={cuisineType}
              onChange={(event) => setCuisineType(event.target.value)}
              className={inputClass}
            >
              <option value="">Select cuisine…</option>
              {CUISINE_TYPES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </Field>
        </FormSection>

        <FormSection title="Menu Setup">
          <Field label="Initial categories / items">
            <textarea
              rows={6}
              value={menuDraft}
              onChange={(event) => setMenuDraft(event.target.value)}
              placeholder={`Appetizers\nMains — Butter Chicken\nMains — Biryani\nDrinks`}
              className={inputClass}
            />
          </Field>
          <p className="text-xs text-slate-500">
            One category or item per line. You can expand the full menu later in
            the dashboard.
          </p>
        </FormSection>

        <FormSection title="Deals & Promotions">
          <Field label="Launch deals">
            <textarea
              rows={4}
              value={promotionsDraft}
              onChange={(event) => setPromotionsDraft(event.target.value)}
              placeholder={`10% off first order\nFree delivery over $40`}
              className={inputClass}
            />
          </Field>
          <p className="text-xs text-slate-500">One promotion per line.</p>
        </FormSection>

        {error ? <p className="text-sm font-medium text-red-600">{error}</p> : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-[#E85D04] px-4 py-3 text-sm font-bold uppercase tracking-wide text-white disabled:opacity-60"
        >
          {isSubmitting ? 'Uploading...' : 'Save Kitchen Setup'}
        </button>
      </form>
    </div>
  );
}
