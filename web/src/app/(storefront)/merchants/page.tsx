import Image from 'next/image';
import Link from 'next/link';
import { HygieneSafetyPrerequisite } from '@/components/hygiene-safety-prerequisite';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1556909212-d5b604d0c90d?w=1600&q=80';

const MODEL_STEPS = [
  {
    step: '01',
    title: 'List your kitchen',
    body: 'Apply in minutes, get verified, and publish your menu with photos and pricing. No storefront, no lease, no commercial build-out required — your home kitchen is your business.',
  },
  {
    step: '02',
    title: 'Receive local orders',
    body: 'Nearby customers discover you on the map and in listings. You accept orders you can fulfil, cook fresh, and hand off for pickup or driver delivery.',
  },
  {
    step: '03',
    title: 'Get paid, grow',
    body: 'Payments are handled securely and deposited to you. Run promotions, build a following, and scale on your own schedule — cook full-time or on the weekends.',
  },
] as const;

const VALUE_PROPS = [
  {
    title: 'Low overhead, higher margins',
    body: 'KitchNazo connects you directly to hungry neighbours without the cost of a restaurant. You keep more of every order because there is no dining room, no front-of-house staff, and no premium rent to cover.',
  },
  {
    title: 'A fair, transparent commission',
    body: 'Our model is simple: we take a small service fee on completed orders to run the platform, payments, and support. No surprise charges — you always know what you earn before you cook.',
  },
  {
    title: 'We bring the customers',
    body: 'We invest in discovery — maps, search, promotions, and a growing community of eaters looking for home-cooked food. You focus on the food; we focus on filling your order queue.',
  },
  {
    title: 'Tools that do the heavy lifting',
    body: 'Your merchant dashboard handles menus, photos, live open/close status, promotions, and orders in one place. Flip your kitchen open when you are cooking and closed when you are done.',
  },
] as const;

const AUDIENCE = [
  {
    src: 'https://images.unsplash.com/photo-1556910103-1c963890d4c2?w=1200&q=80',
    alt: 'Home cook preparing food to sell',
    caption: 'Home cooks turning a passion into income',
  },
  {
    src: 'https://images.unsplash.com/photo-1466637574441-749b8f19452f?w=1200&q=80',
    alt: 'Fresh ingredients ready for cooking',
    caption: 'Specialty and cultural kitchens with loyal followings',
  },
  {
    src: 'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?w=1200&q=80',
    alt: 'Small food business owner',
    caption: 'Caterers and micro-brands testing new markets',
  },
] as const;

export default function MerchantsPage() {
  return (
    <main className="bg-[#FFF9F5]">
      <section className="relative overflow-hidden">
        <div className="relative h-[280px] w-full sm:h-[360px] lg:h-[420px]">
          <Image
            src={HERO_IMAGE}
            alt="Home kitchen entrepreneur cooking for customers"
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/35 to-black/20" />
          <div className="absolute inset-0 flex items-end">
            <div className="mx-auto w-full max-w-5xl px-4 pb-10 sm:px-6 lg:px-8 lg:pb-14">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E85D04]">
                For Merchants
              </p>
              <h1 className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                Turn your kitchen into a business — on your terms
              </h1>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-16 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <HygieneSafetyPrerequisite />

        <section className="space-y-5">
          <h2 className="text-2xl font-extrabold text-[#1A1A1A] sm:text-3xl">
            The KitchNazo business model
          </h2>
          <p className="text-base leading-relaxed text-neutral-700 sm:text-lg">
            KitchNazo is a marketplace that connects independent home kitchens with customers who
            want fresh, local, home-cooked food. Instead of forcing cooks into expensive commercial
            spaces, we give them a digital storefront, a steady stream of nearby customers, and the
            tools to run a real food business from the kitchen they already have.
          </p>
          <p className="text-base leading-relaxed text-neutral-700 sm:text-lg">
            Our revenue comes from a small, transparent service fee on each completed order. That
            keeps our incentives aligned with yours: we only grow when your kitchen grows. There are
            no monthly platform fees to get started and no charge for simply listing — you earn, and
            we earn alongside you, order by order.
          </p>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-extrabold text-[#1A1A1A] sm:text-3xl">How it works</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {MODEL_STEPS.map((item) => (
              <article
                key={item.step}
                className="rounded-2xl border border-[#F0E6DE] bg-white p-6 shadow-sm"
              >
                <span className="text-sm font-extrabold text-[#E85D04]">{item.step}</span>
                <h3 className="mt-2 text-lg font-extrabold text-[#1A1A1A]">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600">{item.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="grid gap-6 sm:grid-cols-2">
          {VALUE_PROPS.map((prop) => (
            <article
              key={prop.title}
              className="rounded-2xl border border-[#F0E6DE] bg-white p-6 shadow-sm"
            >
              <h3 className="text-lg font-extrabold text-[#1A1A1A]">{prop.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-neutral-600">{prop.body}</p>
            </article>
          ))}
        </section>

        <section className="space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">Who joins</p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#1A1A1A] sm:text-3xl">
              Built for every kind of home kitchen
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {AUDIENCE.map((image) => (
              <figure
                key={image.src}
                className="overflow-hidden rounded-2xl border border-[#F0E6DE] bg-white shadow-sm"
              >
                <div className="relative aspect-[4/3]">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, 33vw"
                  />
                </div>
                <figcaption className="p-4 text-sm font-medium leading-relaxed text-neutral-700">
                  {image.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-[#F0E6DE] bg-gradient-to-r from-[#1A1A1A] to-[#3D2A1F] px-6 py-10 text-white sm:px-10">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-extrabold sm:text-3xl">
                Ready to open your kitchen?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-neutral-300 sm:text-base">
                Apply today, get verified, and start receiving orders from your neighbourhood. No
                storefront required — just great food and a place to cook it.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <Link
                href="/apply/kitchen-owner"
                className="inline-flex items-center justify-center rounded-2xl bg-[#E85D04] px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-[#E85D04]/30 transition-opacity hover:opacity-90"
              >
                Become a Merchant
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center justify-center rounded-2xl border border-white/25 px-6 py-3.5 text-sm font-bold text-white transition-colors hover:border-white/60"
              >
                Learn about KitchNazo
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
