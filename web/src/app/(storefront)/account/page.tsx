'use client';

import { UserButton, useUser } from '@clerk/nextjs';
import {
  ChefHat,
  HelpCircle,
  Info,
  Mail,
  MapPin,
  Phone,
  Store,
  Tag,
  UtensilsCrossed,
} from 'lucide-react';
import Link from 'next/link';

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

function formatAddress(address?: ProfileAddress): string | null {
  if (!address) return null;
  const parts = [
    address.line1,
    address.line2,
    address.city,
    address.province,
    address.postalCode,
  ]
    .map((part) => part?.trim())
    .filter(Boolean);
  return parts.length ? parts.join(', ') : null;
}

const ROLE_LABELS: Record<string, string> = {
  admin: 'Administrator',
  kitchen_owner: 'Kitchen Owner',
  driver: 'Delivery Partner',
};

export default function PublicAccountPage() {
  const { isLoaded, isSignedIn, user } = useUser();

  if (!isLoaded) {
    return (
      <main className="mx-auto max-w-lg px-4 py-16 text-center text-neutral-500">
        Loading account…
      </main>
    );
  }

  if (!isSignedIn || !user) {
    return (
      <main className="mx-auto max-w-lg px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-[#F0E6DE] bg-white p-8 text-center shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">Account</p>
          <h1 className="mt-2 text-2xl font-extrabold text-[#1A1A1A]">Sign in to your account</h1>
          <p className="mt-3 text-sm text-neutral-600">
            Save your details, track orders, and pick up where you left off.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/sign-in?redirect_url=/account"
              className="rounded-xl bg-[#E85D04] px-5 py-3 text-sm font-bold text-white"
            >
              Sign In
            </Link>
            <Link
              href="/sign-up?redirect_url=/account"
              className="rounded-xl border border-[#F0E6DE] px-5 py-3 text-sm font-bold text-neutral-800"
            >
              Create Account
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const email = user.primaryEmailAddress?.emailAddress ?? '—';
  const firstName = user.firstName?.trim() || 'there';
  const name =
    user.fullName?.trim() ||
    [user.firstName, user.lastName].filter(Boolean).join(' ') ||
    'Customer';

  const metadata = user.unsafeMetadata as ProfileMetadata;
  const publicMeta = user.publicMetadata as { role?: string };
  const role = publicMeta?.role;
  const roleLabel = role ? ROLE_LABELS[role] : null;
  const phone = metadata?.phone?.trim() || null;
  const address = formatAddress(metadata?.address);

  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '—';

  const quickActions = [
    {
      title: 'Browse kitchens',
      description: 'Discover home cooks near you and order something fresh.',
      href: '/#kitchens',
      icon: UtensilsCrossed,
    },
    {
      title: "Today's deals",
      description: 'See kitchens running promotions right now.',
      href: '/deals',
      icon: Tag,
    },
    {
      title: 'Contact us',
      description: 'Reach the right team for orders and accounts.',
      href: '/contact',
      icon: HelpCircle,
    },
    {
      title: 'About KitchNazo',
      description: 'Learn how home kitchens power fresher food.',
      href: '/about',
      icon: Info,
    },
  ];

  return (
    <main className="bg-[#FFF9F5]">
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">Your account</p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#1A1A1A]">
            Welcome back, {firstName}
          </h1>
          <p className="text-sm text-neutral-600">
            Manage your profile, addresses, and everything tied to your KitchNazo experience.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <section className="rounded-2xl border border-[#F0E6DE] bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <UserButton
                  appearance={{ elements: { avatarBox: 'h-14 w-14' } }}
                />
                <div>
                  <p className="text-lg font-extrabold text-[#1A1A1A]">{name}</p>
                  <p className="text-sm text-neutral-600">{email}</p>
                  {roleLabel ? (
                    <span className="mt-2 inline-flex rounded-full bg-[#FFF1E8] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#E85D04]">
                      {roleLabel}
                    </span>
                  ) : null}
                </div>
              </div>
              <Link
                href="/account/edit"
                className="shrink-0 rounded-xl bg-[#E85D04] px-4 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
              >
                Edit profile
              </Link>
            </div>

            <dl className="mt-6 grid gap-4 border-t border-[#F0E6DE] pt-6 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#E85D04]" />
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-neutral-500">
                    Email
                  </dt>
                  <dd className="mt-0.5 text-sm text-neutral-800">{email}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#E85D04]" />
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-neutral-500">
                    Phone
                  </dt>
                  <dd className="mt-0.5 text-sm text-neutral-800">
                    {phone ?? (
                      <Link href="/account/edit" className="text-[#E85D04] hover:underline">
                        Add a phone number
                      </Link>
                    )}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3 sm:col-span-2">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#E85D04]" />
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-neutral-500">
                    Delivery address
                  </dt>
                  <dd className="mt-0.5 text-sm text-neutral-800">
                    {address ?? (
                      <Link href="/account/edit" className="text-[#E85D04] hover:underline">
                        Add your address
                      </Link>
                    )}
                  </dd>
                </div>
              </div>

              <div className="sm:col-span-2">
                <dt className="text-xs font-bold uppercase tracking-wide text-neutral-500">
                  Member since
                </dt>
                <dd className="mt-0.5 text-sm text-neutral-800">{memberSince}</dd>
              </div>
            </dl>
          </section>

          <section className="flex flex-col gap-4">
            {role === 'kitchen_owner' ? (
              <div className="rounded-2xl border border-[#F0E6DE] bg-gradient-to-br from-[#1A1A1A] to-[#3D2A1F] p-6 text-white shadow-sm">
                <ChefHat className="h-7 w-7 text-[#E85D04]" />
                <h2 className="mt-3 text-lg font-extrabold">Your kitchen dashboard</h2>
                <p className="mt-2 text-sm leading-relaxed text-neutral-300">
                  Manage your menu, orders, hours, and promotions in one place.
                </p>
                <Link
                  href="/dashboard"
                  className="mt-4 inline-flex rounded-xl bg-[#E85D04] px-4 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
                >
                  Open dashboard
                </Link>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#F0E6DE] bg-gradient-to-br from-[#1A1A1A] to-[#3D2A1F] p-6 text-white shadow-sm">
                <Store className="h-7 w-7 text-[#E85D04]" />
                <h2 className="mt-3 text-lg font-extrabold">Cook with KitchNazo</h2>
                <p className="mt-2 text-sm leading-relaxed text-neutral-300">
                  Turn your kitchen into a business. List your menu and start receiving local orders.
                </p>
                <Link
                  href="/merchants"
                  className="mt-4 inline-flex rounded-xl bg-[#E85D04] px-4 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
                >
                  Become a merchant
                </Link>
              </div>
            )}

            <div className="rounded-2xl border border-[#F0E6DE] bg-white p-6 shadow-sm">
              <h2 className="text-lg font-extrabold text-[#1A1A1A]">Need a hand?</h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                Our team is here for orders, accounts, and everything in between.
              </p>
              <Link
                href="/contact"
                className="mt-4 inline-flex rounded-xl border border-[#F0E6DE] bg-[#FFF9F5] px-4 py-2.5 text-sm font-bold text-neutral-800 transition-colors hover:border-[#E85D04]/40 hover:text-[#E85D04]"
              >
                Contact us
              </Link>
            </div>
          </section>
        </div>

        <section>
          <h2 className="text-lg font-extrabold text-[#1A1A1A]">Quick actions</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.title}
                  href={action.href}
                  className="group flex flex-col rounded-2xl border border-[#F0E6DE] bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
                >
                  <Icon className="h-6 w-6 text-[#E85D04]" />
                  <h3 className="mt-3 text-sm font-extrabold text-[#1A1A1A] transition-colors group-hover:text-[#E85D04]">
                    {action.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                    {action.description}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        <Link
          href="/#kitchens"
          className="inline-block text-sm font-bold text-[#E85D04] hover:underline"
        >
          ← Back to kitchens
        </Link>
      </div>
    </main>
  );
}
