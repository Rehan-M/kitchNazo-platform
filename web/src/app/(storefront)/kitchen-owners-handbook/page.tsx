import Image from 'next/image';
import Link from 'next/link';
import { HygieneSafetyPrerequisite } from '@/components/hygiene-safety-prerequisite';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?w=1600&q=80';

const CHAPTERS = [
  { id: 'hygiene', label: 'Food hygiene' },
  { id: 'quality', label: 'Food quality' },
  { id: 'packaging', label: 'Packaging' },
  { id: 'delivery', label: 'On-time delivery' },
] as const;

const HYGIENE_POINTS = [
  {
    title: 'Clean hands, clean surfaces',
    body: 'Wash your hands before and during cooking, and sanitize counters, boards, and utensils between tasks. Cross-contamination is the most common cause of foodborne illness — keep raw and ready-to-eat foods strictly separate.',
  },
  {
    title: 'Mind the temperature danger zone',
    body: 'Bacteria multiply fastest between 4°C and 60°C. Keep cold food cold and hot food hot, cook proteins to safe internal temperatures, and never let prepared food sit out for more than two hours.',
  },
  {
    title: 'Store and label with care',
    body: 'Refrigerate ingredients promptly, use airtight containers, and rotate stock so older items are used first. Fresh ingredients in, safe meals out.',
  },
] as const;

const QUALITY_POINTS = [
  {
    title: 'Cook to order, in small batches',
    body: 'One of KitchNazo’s biggest advantages over restaurants is freshness. Prepare meals when the order comes in rather than in bulk, so vegetables stay crisp and flavours stay vivid.',
  },
  {
    title: 'Be consistent',
    body: 'Customers return for the dish they loved last time. Standardize your recipes, portions, and plating so every order tastes exactly as good as the first.',
  },
  {
    title: 'Use quality ingredients',
    body: 'Great food starts with great ingredients. Source fresh produce and quality proteins — it shows in the taste, earns better reviews, and builds a loyal following.',
  },
] as const;

const PACKAGING_POINTS = [
  {
    title: 'Choose the right container',
    body: 'Use sturdy, food-safe, leak-proof containers sized to the dish. Vented lids for fried and crispy foods, tight seals for saucy dishes, and separate compartments so items don’t turn soggy in transit.',
  },
  {
    title: 'Pack for temperature',
    body: 'Keep hot and cold items apart. Wrap hot dishes to retain warmth and pack cold items so they stay chilled — the meal should arrive as close as possible to how it left your kitchen.',
  },
  {
    title: 'Separate and secure',
    body: 'Bag sauces, dressings, and garnishes on the side. Seal containers, label them clearly, and secure the bag so nothing shifts or spills on the way to the customer.',
  },
  {
    title: 'A neat presentation matters',
    body: 'Clean, well-sealed, thoughtfully packed food signals care. Presentation is part of the experience — it turns a first order into a repeat customer.',
  },
] as const;

const DELIVERY_POINTS = [
  {
    title: 'Set honest prep times',
    body: 'Only promise what your kitchen can deliver. Accurate prep times keep drivers and customers informed and prevent food from sitting and losing quality.',
  },
  {
    title: 'Cook to the pickup window',
    body: 'Time your cooking so the meal is ready — and freshest — right when the driver or customer arrives. Food that waits too long loses heat, texture, and appeal.',
  },
  {
    title: 'Manage your open/closed status',
    body: 'Flip your kitchen closed when you’re at capacity or done for the day. It’s better to pause new orders than to fall behind and deliver late.',
  },
  {
    title: 'Communicate early',
    body: 'If something will run late, update the order status right away. A quick heads-up protects your ratings far more than silence ever will.',
  },
] as const;

const CHECKLIST = [
  'Hands washed and surfaces sanitized before every order',
  'Ingredients fresh, stored correctly, and within date',
  'Food cooked to safe internal temperatures',
  'Dishes cooked to order and portioned consistently',
  'Correct, leak-proof containers with sauces packed separately',
  'Hot and cold items kept apart and sealed',
  'Order labelled clearly and bag secured',
  'Meal timed to be fresh at the pickup window',
] as const;

export default function KitchenOwnersHandbookPage() {
  return (
    <main className="bg-[#FFF9F5]">
      <section className="relative overflow-hidden">
        <div className="relative h-[280px] w-full sm:h-[360px] lg:h-[420px]">
          <Image
            src={HERO_IMAGE}
            alt="Home kitchen owner carefully preparing and packaging a fresh meal"
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/35 to-black/20" />
          <div className="absolute inset-0 flex items-end">
            <div className="mx-auto w-full max-w-5xl px-4 pb-10 sm:px-6 lg:px-8 lg:pb-14">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E85D04]">
                Kitchen Owners Handbook
              </p>
              <h1 className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                Cook safe, pack smart, deliver fresh
              </h1>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-16 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <HygieneSafetyPrerequisite />

        <section className="space-y-5">
          <h2 className="text-2xl font-extrabold text-[#1A1A1A] sm:text-3xl">
            Your reputation is built on every order
          </h2>
          <p className="text-base leading-relaxed text-neutral-700 sm:text-lg">
            On KitchNazo, customers trust you to cook the way you would for your own family. This
            handbook covers the essentials every kitchen owner should master — food hygiene, food
            quality, packaging, and on-time delivery. Get these right, and reviews, repeat orders, and
            a growing reputation follow naturally.
          </p>
          <nav className="flex flex-wrap gap-2 pt-2">
            {CHAPTERS.map((chapter) => (
              <a
                key={chapter.id}
                href={`#${chapter.id}`}
                className="rounded-full border border-[#F0E6DE] bg-white px-4 py-2 text-sm font-semibold text-neutral-700 transition-colors hover:border-[#E85D04] hover:text-[#E85D04]"
              >
                {chapter.label}
              </a>
            ))}
          </nav>
        </section>

        <section id="hygiene" className="scroll-mt-24 space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">Chapter 1</p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#1A1A1A] sm:text-3xl">
              Food hygiene comes first
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-neutral-700">
              Safe food is non-negotiable. Good hygiene protects your customers, your reputation, and
              your place on the platform. These habits should be second nature in every service.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {HYGIENE_POINTS.map((point) => (
              <article
                key={point.title}
                className="rounded-2xl border border-[#F0E6DE] bg-white p-6 shadow-sm"
              >
                <h3 className="text-lg font-extrabold text-[#1A1A1A]">{point.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600">{point.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="quality" className="scroll-mt-24 space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">Chapter 2</p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#1A1A1A] sm:text-3xl">
              Quality that keeps customers coming back
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-neutral-700">
              Freshness and consistency are what set home kitchens apart. Every plate is a chance to
              earn a five-star review and a loyal regular.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {QUALITY_POINTS.map((point) => (
              <article
                key={point.title}
                className="rounded-2xl border border-[#F0E6DE] bg-white p-6 shadow-sm"
              >
                <h3 className="text-lg font-extrabold text-[#1A1A1A]">{point.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600">{point.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="packaging" className="scroll-mt-24 space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">Chapter 3</p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#1A1A1A] sm:text-3xl">
              Packaging protects the experience
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-neutral-700">
              Great food can be ruined by poor packaging. The right container keeps your meal intact,
              at the right temperature, and looking as good as it tasted in your kitchen.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            {PACKAGING_POINTS.map((point) => (
              <article
                key={point.title}
                className="rounded-2xl border border-[#F0E6DE] bg-white p-6 shadow-sm"
              >
                <h3 className="text-lg font-extrabold text-[#1A1A1A]">{point.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600">{point.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="delivery" className="scroll-mt-24 space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">Chapter 4</p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#1A1A1A] sm:text-3xl">
              On-time delivery, every time
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-neutral-700">
              Timing is part of the meal. Food that arrives late — or sits waiting after it&apos;s
              cooked — loses the freshness that makes home cooking special. Timing and communication
              keep every order on track.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            {DELIVERY_POINTS.map((point) => (
              <article
                key={point.title}
                className="rounded-2xl border border-[#F0E6DE] bg-white p-6 shadow-sm"
              >
                <h3 className="text-lg font-extrabold text-[#1A1A1A]">{point.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600">{point.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="grid items-start gap-8 lg:grid-cols-2">
          <div className="relative aspect-[5/4] overflow-hidden rounded-2xl border border-[#F0E6DE] shadow-sm">
            <Image
              src="https://images.unsplash.com/photo-1526367790999-0150786686a2?w=1200&q=80"
              alt="Neatly packaged meal ready for on-time delivery"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
          <div className="rounded-2xl border border-[#F0E6DE] bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-extrabold text-[#1A1A1A]">The pre-handoff checklist</h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600">
              Run through this before every order leaves your kitchen.
            </p>
            <ul className="mt-5 space-y-3">
              {CHECKLIST.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FFF1E8] text-xs font-bold text-[#E85D04]">
                    ✓
                  </span>
                  <span className="text-sm leading-relaxed text-neutral-700">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-[#F0E6DE] bg-gradient-to-r from-[#1A1A1A] to-[#3D2A1F] px-6 py-10 text-white sm:px-10">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-extrabold sm:text-3xl">Put the handbook into practice</h2>
              <p className="mt-3 text-sm leading-relaxed text-neutral-300 sm:text-base">
                Manage your menu, hours, and orders from your dashboard — or learn more about how the
                KitchNazo model works.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center rounded-2xl bg-[#E85D04] px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-[#E85D04]/30 transition-opacity hover:opacity-90"
              >
                Go to dashboard
              </Link>
              <Link
                href="/learning-center"
                className="inline-flex items-center justify-center rounded-2xl border border-white/25 px-6 py-3.5 text-sm font-bold text-white transition-colors hover:border-white/60"
              >
                How KitchNazo works
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
