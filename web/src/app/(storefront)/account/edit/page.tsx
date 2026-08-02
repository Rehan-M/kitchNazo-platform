'use client';

import { useClerk, useUser } from '@clerk/nextjs';
import { ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

type ProfileAddress = {
  line1?: string;
  line2?: string;
  city?: string;
  province?: string;
  postalCode?: string;
};

type ProfileMetadata = {
  phone?: string;
  address?: ProfileAddress;
};

const inputClass =
  'mt-2 w-full rounded-xl border border-[#F0E6DE] bg-[#FFF9F5] px-4 py-3 text-sm text-neutral-800 focus:border-[#E85D04] focus:outline-none';
const labelClass = 'block text-sm font-semibold text-neutral-800';

export default function EditProfilePage() {
  const router = useRouter();
  const { isLoaded, isSignedIn, user } = useUser();
  const { openUserProfile } = useClerk();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('');
  const [postalCode, setPostalCode] = useState('');

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!user) return;
    const metadata = user.unsafeMetadata as ProfileMetadata;
    setFirstName(user.firstName ?? '');
    setLastName(user.lastName ?? '');
    setPhone(metadata?.phone ?? '');
    setLine1(metadata?.address?.line1 ?? '');
    setLine2(metadata?.address?.line2 ?? '');
    setCity(metadata?.address?.city ?? '');
    setProvince(metadata?.address?.province ?? '');
    setPostalCode(metadata?.address?.postalCode ?? '');
  }, [user]);

  if (!isLoaded) {
    return (
      <main className="mx-auto max-w-lg px-4 py-16 text-center text-neutral-500">
        Loading…
      </main>
    );
  }

  if (!isSignedIn || !user) {
    return (
      <main className="mx-auto max-w-lg px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-[#F0E6DE] bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-extrabold text-[#1A1A1A]">Sign in to edit your profile</h1>
          <p className="mt-3 text-sm text-neutral-600">
            You need to be signed in to update your account details.
          </p>
          <Link
            href="/sign-in?redirect_url=/account/edit"
            className="mt-6 inline-flex rounded-xl bg-[#E85D04] px-5 py-3 text-sm font-bold text-white"
          >
            Sign In
          </Link>
        </div>
      </main>
    );
  }

  const email = user.primaryEmailAddress?.emailAddress ?? '—';

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(false);
    setIsSaving(true);

    try {
      const existingMetadata = (user.unsafeMetadata as ProfileMetadata) ?? {};
      await user.update({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        unsafeMetadata: {
          ...existingMetadata,
          phone: phone.trim(),
          address: {
            line1: line1.trim(),
            line2: line2.trim(),
            city: city.trim(),
            province: province.trim(),
            postalCode: postalCode.trim(),
          },
        },
      });
      await user.reload();
      setSuccess(true);
    } catch {
      setError('We couldn’t save your changes. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="bg-[#FFF9F5]">
      <div className="mx-auto max-w-3xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">Account</p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#1A1A1A]">Edit profile</h1>
          <p className="text-sm text-neutral-600">
            Update your personal details and delivery address. Changes are saved to your KitchNazo
            account.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="space-y-8 rounded-2xl border border-[#F0E6DE] bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="space-y-5">
            <h2 className="text-lg font-extrabold text-[#1A1A1A]">Personal details</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="firstName" className={labelClass}>
                  First name
                </label>
                <input
                  id="firstName"
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  autoComplete="given-name"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="lastName" className={labelClass}>
                  Last name
                </label>
                <input
                  id="lastName"
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  autoComplete="family-name"
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="phone" className={labelClass}>
                  Phone number
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoComplete="tel"
                  placeholder="(905) 555-0134"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="space-y-5 border-t border-[#F0E6DE] pt-8">
            <div>
              <h2 className="text-lg font-extrabold text-[#1A1A1A]">Delivery address</h2>
              <p className="mt-1 text-sm text-neutral-600">
                Where should kitchens and drivers bring your orders?
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="line1" className={labelClass}>
                  Street address
                </label>
                <input
                  id="line1"
                  type="text"
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  autoComplete="address-line1"
                  placeholder="123 Main Street"
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="line2" className={labelClass}>
                  Apartment, suite, unit <span className="text-neutral-400">(optional)</span>
                </label>
                <input
                  id="line2"
                  type="text"
                  value={line2}
                  onChange={(e) => setLine2(e.target.value)}
                  autoComplete="address-line2"
                  placeholder="Unit 4B"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="city" className={labelClass}>
                  City
                </label>
                <input
                  id="city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  autoComplete="address-level2"
                  placeholder="Hamilton"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="province" className={labelClass}>
                  Province
                </label>
                <input
                  id="province"
                  type="text"
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  autoComplete="address-level1"
                  placeholder="ON"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="postalCode" className={labelClass}>
                  Postal code
                </label>
                <input
                  id="postalCode"
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  autoComplete="postal-code"
                  placeholder="L8P 1A1"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {error ? (
            <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {error}
            </p>
          ) : null}
          {success ? (
            <p className="rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
              Your profile has been updated.
            </p>
          ) : null}

          <div className="flex flex-col gap-3 border-t border-[#F0E6DE] pt-6 sm:flex-row">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center justify-center rounded-2xl bg-[#E85D04] px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-[#E85D04]/30 transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {isSaving ? 'Saving…' : 'Save changes'}
            </button>
            <Link
              href="/account"
              className="inline-flex items-center justify-center rounded-2xl border border-[#F0E6DE] px-6 py-3.5 text-sm font-bold text-neutral-800 transition-colors hover:border-[#E85D04]/40"
            >
              Cancel
            </Link>
          </div>
        </form>

        <section className="rounded-2xl border border-[#F0E6DE] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-[#E85D04]" />
            <div>
              <h2 className="text-lg font-extrabold text-[#1A1A1A]">Email &amp; security</h2>
              <p className="mt-1 text-sm leading-relaxed text-neutral-600">
                Your sign-in email is{' '}
                <span className="font-semibold text-neutral-800">{email}</span>. Changing your email
                or password requires a quick verification step for your security.
              </p>
              <button
                type="button"
                onClick={() => openUserProfile()}
                className="mt-4 inline-flex rounded-xl border border-[#F0E6DE] bg-[#FFF9F5] px-4 py-2.5 text-sm font-bold text-neutral-800 transition-colors hover:border-[#E85D04]/40 hover:text-[#E85D04]"
              >
                Manage email &amp; password
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
