'use client';

import { useRegistrationGate } from '@/hooks/use-registration-gate';
import {
  submitRegistration,
  type DriverApplicationData,
} from '@/lib/registrations-api';
import {
  AlreadyApprovedCard,
  ApplicationShell,
  AuthRequiredPrompt,
  Field,
  FormSection,
  inputClass,
  PendingApplicationCard,
} from '@/components/apply-form-shared';
import { useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function DriverApplyPage() {
  const router = useRouter();
  const { getToken } = useAuth();
  const {
    gateState,
    withdrawing,
    gateError,
    withdraw,
    isLoaded,
    isSignedIn,
    user,
  } = useRegistrationGate('driver');

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicleMake, setVehicleMake] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
  const [licensePlate, setLicensePlate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
        title="Sign in to apply as a Driver"
        returnUrl="/apply/driver"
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
          type="driver"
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

  if (metadata.role === 'driver') {
    return (
      <AlreadyApprovedCard
        title="You're already a registered driver"
        message="Your account has driver access. Open the driver tools in the mobile app to accept deliveries."
        ctaHref="/apply"
        ctaLabel="Back to Applications"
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
    setIsSubmitting(true);
    setError(null);

    const applicationData: DriverApplicationData = {
      vehicleMake: vehicleMake.trim(),
      vehicleModel: vehicleModel.trim(),
      licensePlate: licensePlate.trim().toUpperCase(),
    };

    try {
      await submitRegistration(
        {
          type: 'driver',
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: phone.trim() || undefined,
          applicationData,
        },
        () => getToken(),
      );

      await user?.reload();
      router.push('/apply/success?type=driver');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Application failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ApplicationShell
      eyebrow="Driver Application"
      title="Tell us about you and your vehicle"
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
          <Field label="Phone" required>
            <input
              required
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="555-0100"
              className={inputClass}
            />
          </Field>
          <p className="text-xs text-neutral-500">
            Signed in as {user?.primaryEmailAddress?.emailAddress}
          </p>
        </FormSection>

        <FormSection title="Vehicle Details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Make" required>
              <input
                required
                value={vehicleMake}
                onChange={(event) => setVehicleMake(event.target.value)}
                placeholder="Toyota"
                className={inputClass}
              />
            </Field>
            <Field label="Model" required>
              <input
                required
                value={vehicleModel}
                onChange={(event) => setVehicleModel(event.target.value)}
                placeholder="Corolla"
                className={inputClass}
              />
            </Field>
          </div>
          <Field label="License Plate" required>
            <input
              required
              value={licensePlate}
              onChange={(event) => setLicensePlate(event.target.value)}
              placeholder="ABCD 123"
              className={`${inputClass} uppercase`}
            />
          </Field>
        </FormSection>

        {error ? <p className="text-sm font-medium text-red-600">{error}</p> : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-[#E85D04] px-4 py-3 text-sm font-bold uppercase tracking-wide text-white disabled:opacity-60"
        >
          {isSubmitting ? 'Submitting…' : 'Submit Application'}
        </button>
      </form>
    </ApplicationShell>
  );
}
