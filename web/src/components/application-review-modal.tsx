'use client';

import type { PendingRegistration } from '@/types/admin';
import { Check, ExternalLink, FileText, X } from 'lucide-react';
import type { ReactNode } from 'react';

type ApplicationReviewModalProps = {
  registration: PendingRegistration;
  acting: boolean;
  onClose: () => void;
  onApprove: () => void;
  onReject: () => void;
};

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function formatAgreementTimestamp(iso: string | null | undefined): string {
  if (!iso) return 'Not recorded';

  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Not recorded';

  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function isImageUrl(url: string): boolean {
  return /\.(png|jpe?g|webp|gif)(\?|$)/i.test(url);
}

function isPdfUrl(url: string): boolean {
  return /\.pdf(\?|$)/i.test(url);
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="grid gap-1 border-b border-neutral-100 py-3 sm:grid-cols-[11rem_1fr] sm:gap-4">
      <dt className="text-xs font-bold uppercase tracking-wide text-neutral-500">
        {label}
      </dt>
      <dd className="text-sm font-medium text-neutral-900">{value || '—'}</dd>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-neutral-200 bg-white">
      <div className="border-b border-neutral-200 bg-neutral-50 px-5 py-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600">
          {title}
        </h3>
      </div>
      <dl className="px-5 py-1">{children}</dl>
    </section>
  );
}

export function ApplicationReviewModal({
  registration,
  acting,
  onClose,
  onApprove,
  onReject,
}: ApplicationReviewModalProps) {
  const data = registration.applicationData ?? {};
  const isKitchen = registration.type === 'kitchen_owner';

  const kitchenName = asString(data.kitchenName);
  const operatingAddress =
    asString(data.address) ?? asString(data.fullAddress);
  const contactEmail = asString(data.contactEmail) ?? registration.email;
  const description = asString(data.description);
  const homeAddress = asString(data.homeAddress);

  const certificateUrl =
    registration.foodHandlingCertificateUrl ??
    asString(data.foodHandlingCertificateUrl);
  const vendorAgreementSignedAt =
    registration.vendorAgreementSignedAt ??
    asString(data.vendorAgreementSignedAt) ??
    (registration.agreedToTerms || data.agreedToTerms === true
      ? registration.createdAt
      : null);

  const vehicleMake = asString(data.vehicleMake);
  const vehicleModel = asString(data.vehicleModel);
  const licensePlate = asString(data.licensePlate);

  return (
    <>
      <button
        type="button"
        aria-label="Close application review"
        className="fixed inset-0 z-40 bg-neutral-950/50 backdrop-blur-sm"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="application-review-title"
        className="fixed inset-x-4 top-[5vh] z-50 mx-auto flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 shadow-2xl sm:inset-x-auto"
      >
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-neutral-200 bg-white px-6 py-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">
              Compliance review
            </p>
            <h2
              id="application-review-title"
              className="mt-1 text-xl font-extrabold text-neutral-900"
            >
              {registration.firstName} {registration.lastName}
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              {isKitchen ? 'Kitchen Owner Application' : 'Driver Application'} ·
              Submitted{' '}
              {new Date(registration.createdAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={acting}
            className="rounded-lg border border-neutral-200 p-2 text-neutral-600 transition-colors hover:bg-neutral-50 hover:text-neutral-900 disabled:opacity-60"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          <Section title="Applicant Details">
            <DetailRow
              label="Name"
              value={`${registration.firstName} ${registration.lastName}`}
            />
            <DetailRow label="Email" value={registration.email} />
            <DetailRow label="Phone" value={registration.phone} />
            <DetailRow
              label="Home Address"
              value={homeAddress ?? 'Not provided on application'}
            />
            {isKitchen ? (
              <DetailRow label="Business Contact Email" value={contactEmail} />
            ) : null}
          </Section>

          {isKitchen ? (
            <Section title="Kitchen Details">
              <DetailRow label="Kitchen Name" value={kitchenName} />
              <DetailRow label="Operating Address" value={operatingAddress} />
              {description ? (
                <DetailRow label="Description" value={description} />
              ) : null}
            </Section>
          ) : (
            <Section title="Vehicle Details">
              <DetailRow label="Make" value={vehicleMake} />
              <DetailRow label="Model" value={vehicleModel} />
              <DetailRow label="License Plate" value={licensePlate} />
            </Section>
          )}

          {isKitchen ? (
            <Section title="Compliance & Legal">
              <DetailRow
                label="Vendor Agreement"
                value={
                  <span>
                    Vendor Agreement Signed:{' '}
                    <span className="font-semibold text-emerald-800">
                      {formatAgreementTimestamp(vendorAgreementSignedAt)}
                    </span>
                  </span>
                }
              />
              <DetailRow
                label="Food Safety Certificate"
                value={
                  certificateUrl ? (
                    <div className="space-y-3">
                      <a
                        href={certificateUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E85D04] underline decoration-[#E85D04]/40 underline-offset-2 hover:text-[#c44e03]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Open certificate in new tab
                      </a>

                      {isImageUrl(certificateUrl) ? (
                        <img
                          src={certificateUrl}
                          alt="Uploaded food safety certificate"
                          className="max-h-64 w-full rounded-lg border border-neutral-200 object-contain bg-neutral-100"
                        />
                      ) : isPdfUrl(certificateUrl) ? (
                        <div className="overflow-hidden rounded-lg border border-neutral-200 bg-neutral-100">
                          <iframe
                            title="Food safety certificate PDF"
                            src={certificateUrl}
                            className="h-72 w-full"
                          />
                        </div>
                      ) : (
                        <p className="inline-flex items-center gap-1.5 text-xs text-neutral-500">
                          <FileText className="h-3.5 w-3.5" />
                          Preview unavailable for this file type — use the link
                          above.
                        </p>
                      )}
                    </div>
                  ) : (
                    <span className="font-semibold text-red-700">
                      No certificate on file
                    </span>
                  )
                }
              />
            </Section>
          ) : null}
        </div>

        <footer className="flex shrink-0 flex-col-reverse gap-3 border-t border-neutral-200 bg-white px-6 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={acting}
            onClick={onReject}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-red-700 transition-colors hover:bg-red-100 disabled:opacity-60"
          >
            <X className="h-3.5 w-3.5" />
            {acting ? 'Working…' : 'Reject'}
          </button>
          <button
            type="button"
            disabled={acting}
            onClick={onApprove}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-emerald-800 transition-colors hover:bg-emerald-100 disabled:opacity-60"
          >
            <Check className="h-3.5 w-3.5" />
            {acting ? 'Working…' : 'Approve'}
          </button>
        </footer>
      </div>
    </>
  );
}
