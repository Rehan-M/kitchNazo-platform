import { ChefHat, Car, Clock3, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

const OPTIONS = [
  {
    href: '/apply/kitchen-owner',
    title: 'Kitchen Owner',
    description:
      'List your kitchen on KitcheNazo, manage your menu, and receive pickup orders from local customers.',
    icon: ChefHat,
    highlights: ['Menu & photo management', 'Order command center', 'Promotions & specials'],
  },
  {
    href: '/apply/driver',
    title: 'Delivery Driver',
    description:
      'Join our driver network to accept delivery runs from active kitchens in your area.',
    icon: Car,
    highlights: ['Flexible availability', 'Accept nearby orders', 'Track deliveries in app'],
  },
] as const;

export default function ApplyLandingPage() {
  return (
    <div className="space-y-10">
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">
          Join the Marketplace
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-neutral-900 sm:text-4xl">
          Apply to partner with KitcheNazo
        </h1>
        <p className="mt-4 text-base leading-relaxed text-neutral-600">
          Create a free account, submit your application, and our admin team will review it.
          Once approved, you&apos;ll get access to your dashboard or driver tools.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {OPTIONS.map(({ href, title, description, icon: Icon, highlights }) => (
          <article
            key={href}
            className="flex flex-col rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF9F5] text-[#E85D04]">
              <Icon className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-extrabold text-neutral-900">{title}</h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-neutral-600">
              {description}
            </p>
            <ul className="mt-4 space-y-2">
              {highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-sm text-neutral-700"
                >
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                  {item}
                </li>
              ))}
            </ul>
            <Link
              href={href}
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#E85D04] px-4 py-3 text-sm font-bold uppercase tracking-wide text-white transition-opacity hover:opacity-90"
            >
              Apply as {title}
            </Link>
          </article>
        ))}
      </div>

      <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-[#E85D04]" />
          <div>
            <p className="font-bold text-neutral-900">How it works</p>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-neutral-600">
              <li>Create an account or sign in with your existing one.</li>
              <li>Complete the application form for your role.</li>
              <li>Our admin team reviews your submission (usually within 1–2 business days).</li>
              <li>Once approved, your Clerk account is upgraded and you can sign in to your tools.</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
