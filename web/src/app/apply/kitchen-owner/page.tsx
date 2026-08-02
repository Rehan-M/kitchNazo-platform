'use client';

import { useRegistrationGate } from '@/hooks/use-registration-gate';
import { submitKitchenOwnerRegistration } from '@/lib/registrations-api';
import {
  clearRegistrationDraft,
  loadRegistrationDraft,
} from '@/lib/registration-draft';
import {
  AlreadyApprovedCard,
  ApplicationShell,
  AuthRequiredPrompt,
  Field,
  FormSection,
  inputClass,
  PendingApplicationCard,
} from '@/components/apply-form-shared';
import { ONTARIO_FOOD_HANDLER_URL } from '@/components/hygiene-safety-prerequisite';
import { KitchenVendorAgreementText } from '@/components/kitchen-vendor-agreement-text';
import { useAuth } from '@clerk/nextjs';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

export default function KitchenOwnerApplyPage() {
  const router = useRouter();
  const { getToken } = useAuth();
  const certificateInputRef = useRef<HTMLInputElement>(null);
  const {
    gateState,
    withdrawing,
    gateError,
    withdraw,
    isLoaded,
    isSignedIn,
    user,
  } = useRegistrationGate('kitchen_owner');

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [kitchenName, setKitchenName] = useState('');
  const [fullKitchenAddress, setFullKitchenAddress] = useState('');
  const [description, setDescription] = useState('');
  const [hasFoodHandlingCertificate, setHasFoodHandlingCertificate] =
    useState(false);
  const [certificateFile, setCertificateFile] = useState<File | null>(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const draft = loadRegistrationDraft();
    if (draft?.role === 'kitchen_owner' && draft.fullKitchenAddress) {
      setFullKitchenAddress(draft.fullKitchenAddress);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    setFirstName(user.firstName ?? '');
    setLastName(user.lastName ?? '');
  }, [user]);

  if (!isLoaded || gateState === 'loading') {
    return <p className="text-sm text-neutral-500">Loading…</p>;
  }

  if (!isSignedIn) {
    return (
      <AuthRequiredPrompt
        title="Sign in to apply as a Kitchen Owner"
        returnUrl="/apply/kitchen-owner"
      />
    );
  }

  const metadata = user?.publicMetadata as {
    role?: string;
    applicationStatus?: string;
  };

  if (gateState === 'pending') {
    return (
      <>
        <PendingApplicationCard
          type="kitchen_owner"
          onWithdraw={() => void withdraw()}
          withdrawing={withdrawing}
        />
        {gateError ? (
          <p className="mx-auto mt-4 max-w-lg text-center text-sm font-medium text-red-600">
            {gateError}
          </p>
        ) : null}
      </>
    );
  }

  if (metadata.role === 'kitchen_owner' || metadata.role === 'kitchen_staff') {
    const kitchenName =
      typeof (user?.publicMetadata as { kitchenName?: string })?.kitchenName ===
      'string'
        ? (user?.publicMetadata as { kitchenName?: string }).kitchenName
        : null;
    const kitchenId =
      typeof (user?.publicMetadata as { kitchenId?: string })?.kitchenId ===
      'string'
        ? (user?.publicMetadata as { kitchenId?: string }).kitchenId
        : null;
    const hintParts = [
      user?.primaryEmailAddress?.emailAddress,
      kitchenName ? `"${kitchenName}"` : null,
      kitchenId ? `ID ${kitchenId}` : null,
    ].filter(Boolean);

    return (
      <AlreadyApprovedCard
        title="You're already a kitchen partner"
        message="Your account has kitchen access. Head to the dashboard to manage your menu and orders — or finish storefront setup if you haven't yet."
        ctaHref="/orders"
        ctaLabel="Open Kitchen Dashboard"
        accountHint={hintParts.join(' · ') || null}
      />
    );
  }

  if (metadata.role === 'admin') {
    return (
      <AlreadyApprovedCard
        title="Admin accounts can't submit applications"
        message="You're signed in as a platform admin. Use the admin console to review applications."
        ctaHref="/admin/registrations"
        ctaLabel="Review Registrations"
      />
    );
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!hasFoodHandlingCertificate) {
      setError(
        'You must confirm that you have completed a government-approved Food Handling Certification course.',
      );
      return;
    }

    if (!certificateFile) {
      setError('Please upload your Food Handler Certificate.');
      return;
    }

    if (!agreedToTerms) {
      setError(
        'You must agree to the Kitchen Vendor Agreement before submitting your application.',
      );
      return;
    }

    setIsSubmitting(true);

    try {
      await submitKitchenOwnerRegistration(
        {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: phone.trim() || undefined,
          certificateFile,
          applicationData: {
            kitchenName: kitchenName.trim(),
            fullAddress: fullKitchenAddress.trim(),
            contactEmail: contactEmail.trim(),
            hasFoodHandlingCertificate: true,
            agreedToTerms: true,
            ...(description.trim() ? { description: description.trim() } : {}),
          },
        },
        () => getToken(),
      );

      await user?.reload();
      clearRegistrationDraft();
      router.push('/apply/success?type=kitchen_owner');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Application failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ApplicationShell
      eyebrow="Kitchen Owner Application"
      title="Tell us about your kitchen"
      backHref="/apply"
    >
      <form onSubmit={(event) => void handleSubmit(event)} className="space-y-6">
        <FormSection title="Contact Information">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="First Name" required>
              <input
                required
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Last Name" required>
              <input
                required
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
                className={inputClass}
              />
            </Field>
          </div>
          <Field label="Phone">
            <input
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="555-0100"
              className={inputClass}
            />
          </Field>
          <Field label="Business Contact Email" required>
            <input
              required
              type="email"
              name="contactEmail"
              value={contactEmail}
              onChange={(event) => setContactEmail(event.target.value)}
              placeholder="kitchen@example.com"
              className={inputClass}
            />
          </Field>
        </FormSection>

        <FormSection title="Kitchen Details">
          <Field label="Kitchen Name" required>
            <input
              required
              value={kitchenName}
              onChange={(event) => setKitchenName(event.target.value)}
              placeholder="ROZ & NAZ"
              className={inputClass}
            />
          </Field>
          <Field label="Full Kitchen Address" required>
            <input
              required
              value={fullKitchenAddress}
              onChange={(event) => setFullKitchenAddress(event.target.value)}
              placeholder="45 King St W, Hamilton, ON L8P 1A1"
              className={inputClass}
            />
          </Field>
          <Field label="Description">
            <textarea
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Cuisine type, specialties, hours…"
              className={inputClass}
            />
          </Field>
        </FormSection>

        <FormSection title="Hygiene & Safety">
          <div className="rounded-xl border border-[#E85D04]/30 bg-[#FFF1E8] p-4">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                required
                checked={hasFoodHandlingCertificate}
                onChange={(event) =>
                  setHasFoodHandlingCertificate(event.target.checked)
                }
                className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 text-[#E85D04] focus:ring-[#E85D04]"
              />
              <span className="text-sm font-medium leading-relaxed text-slate-800">
                I confirm that I have completed a government-approved Food
                Handling Certification course.
              </span>
            </label>
            <p className="mt-3 pl-7 text-xs leading-relaxed text-slate-600">
              Complete Ontario Food Handler Training and Certification:{' '}
              <Link
                href={ONTARIO_FOOD_HANDLER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#E85D04] underline decoration-[#E85D04]/40 underline-offset-2 hover:text-[#c44e03]"
              >
                ontario.ca/page/food-handler-training-and-certification
              </Link>
            </p>
          </div>

          <div>
            <p className="mb-1.5 text-sm font-semibold text-slate-800">
              Upload Food Handler Certificate{' '}
              <span className="text-[#E85D04]">*</span>
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => certificateInputRef.current?.click()}
                className="rounded-xl border border-dashed border-[#E85D04]/50 bg-[#FFF1E8] px-4 py-2.5 text-sm font-semibold text-[#E85D04] transition-colors hover:border-[#E85D04] hover:bg-[#FFE4D1] disabled:opacity-60"
              >
                Upload
              </button>
              <span className="text-xs text-slate-500">
                {certificateFile
                  ? certificateFile.name
                  : 'PDF or image, max 5 MB'}
              </span>
            </div>
            <input
              ref={certificateInputRef}
              type="file"
              accept="image/*,.pdf,application/pdf"
              required
              className="sr-only"
              onChange={(event) => {
                setCertificateFile(event.target.files?.[0] ?? null);
              }}
            />
          </div>
        </FormSection>

        <FormSection title="Kitchen Vendor Agreement">
          <div className="overflow-hidden rounded-xl border border-neutral-300 bg-white shadow-sm">
            <div className="border-b border-neutral-200 bg-neutral-50 px-5 py-3">
              <p className="text-xs font-bold uppercase tracking-wide text-neutral-500">
                Scroll to read the full agreement
              </p>
            </div>
            <div className="h-80 overflow-y-auto px-5 py-5 sm:h-96">
              <KitchenVendorAgreementText />
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-4 shadow-sm">
            <input
              type="checkbox"
              required
              checked={agreedToTerms}
              onChange={(event) => setAgreedToTerms(event.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 rounded border-neutral-300 text-[#E85D04] focus:ring-[#E85D04]"
            />
            <span className="text-sm font-medium text-neutral-800">
              I have read, understood, and agree to the Kitchen Vendor
              Agreement.
            </span>
          </label>
        </FormSection>

        {error ? <p className="text-sm font-medium text-red-600">{error}</p> : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-[#E85D04] px-4 py-3 text-sm font-bold uppercase tracking-wide text-white disabled:opacity-60"
        >
          {isSubmitting ? 'Uploading...' : 'Submit Application'}
        </button>
      </form>
    </ApplicationShell>
  );
}
