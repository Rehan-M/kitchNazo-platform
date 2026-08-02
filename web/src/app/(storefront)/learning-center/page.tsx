import Image from 'next/image';
import Link from 'next/link';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1507048331197-7d4ac70811cf?w=1600&q=80';

const PILLARS = [
  {
    tag: 'For eaters',
    title: 'Fresh food from real homes',
    body: 'Customers discover nearby home kitchens, order meals cooked to order, and choose pickup or driver delivery — fresher and often more affordable than a restaurant.',
  },
  {
    tag: 'For cooks',
    title: 'A business without a storefront',
    body: 'Home cooks list a menu, receive local orders, and get paid — no lease, no dining room, no commercial build-out required.',
  },
  {
    tag: 'For drivers',
    title: 'Flexible local earnings',
    body: 'Delivery partners pick up orders from home kitchens and bring them to customers, earning on a schedule that fits their life.',
  },
] as const;

const JOURNEY = [
  {
    step: '01',
    title: 'A cook joins KitchNazo',
    body: 'A home cook applies as a merchant and shares their kitchen address. We verify the details and convert the address into map coordinates so nearby customers can find them.',
    detail:
      'Once approved, the kitchen gets a dashboard to build its menu, upload photos, set pricing, and flip its status open or closed.',
  },
  {
    step: '02',
    title: 'The kitchen goes live on the map',
    body: 'The kitchen appears in listings and on the discovery map with a live status dot — green when open and taking orders, red when closed.',
    detail:
      'Customers browsing nearby see the menu, ratings, and any active promotions the kitchen is running to attract first-time orders.',
  },
  {
    step: '03',
    title: 'A customer places an order',
    body: 'A hungry neighbour finds the kitchen by searching, filtering by distance, or scanning the map, then adds dishes to their cart and checks out securely.',
    detail:
      'The customer chooses pickup or delivery and pays through the platform — no cash handoffs, no guesswork.',
  },
  {
    step: '04',
    title: 'The cook prepares it fresh',
    body: 'The order lands in the kitchen dashboard. Because home kitchens cook to order in small batches, the meal is made fresh rather than reheated from a warming tray.',
    detail:
      'The cook accepts the order, prepares it, and marks it ready for pickup or driver collection.',
  },
  {
    step: '05',
    title: 'Delivery or pickup',
    body: 'For delivery orders, a nearby driver collects the food and brings it to the customer. For pickup, the customer swings by at the time that suits them.',
    detail:
      'Everyone stays informed as the order moves from accepted to ready to on its way.',
  },
  {
    step: '06',
    title: 'Everyone grows',
    body: 'The customer enjoys a fresh, local meal. The cook earns and builds a following through reviews and repeat orders. The driver earns for the trip.',
    detail:
      'KitchNazo takes a small, transparent service fee on completed orders — so the platform only grows when its kitchens do.',
  },
] as const;

const REVENUE_POINTS = [
  {
    title: 'Per-order service fee',
    body: 'KitchNazo earns a small percentage on each completed order. There are no monthly platform fees and no charge just to list — cooks earn first, and we earn alongside them.',
  },
  {
    title: 'Optional promotions',
    body: 'Kitchens can run their own discounts and deals to attract customers. Promotions are a growth tool for the merchant, not an extra cost from the platform.',
  },
  {
    title: 'Aligned incentives',
    body: 'Because our revenue is tied to completed orders, every part of the platform — discovery, maps, support — is built to help kitchens sell more.',
  },
] as const;

export default function LearningCenterPage() {
  return (
    <main className="bg-[#FFF9F5]">
      <section className="relative overflow-hidden">
        <div className="relative h-[280px] w-full sm:h-[360px] lg:h-[420px]">
          <Image
            src={HERO_IMAGE}
            alt="A home cook plating a fresh meal in their kitchen"
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/35 to-black/20" />
          <div className="absolute inset-0 flex items-end">
            <div className="mx-auto w-full max-w-5xl px-4 pb-10 sm:px-6 lg:px-8 lg:pb-14">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E85D04]">
                Learning Center
              </p>
              <h1 className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                How KitchNazo works, step by step
              </h1>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-16 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <section className="space-y-5">
          <h2 className="text-2xl font-extrabold text-[#1A1A1A] sm:text-3xl">
            The big idea
          </h2>
          <p className="text-base leading-relaxed text-neutral-700 sm:text-lg">
            KitchNazo is a marketplace that connects three groups of people: talented home cooks,
            hungry neighbours, and local delivery drivers. Instead of forcing cooks into expensive
            commercial kitchens, we give them a digital storefront and the tools to run a real food
            business from the kitchen they already have.
          </p>
          <p className="text-base leading-relaxed text-neutral-700 sm:text-lg">
            The result is fresher food for customers, a low-risk business for cooks, and flexible work
            for drivers — all within the same neighbourhood. Here&apos;s exactly how it fits together.
          </p>
        </section>

        <section className="grid gap-6 md:grid-cols-3">
          {PILLARS.map((pillar) => (
            <article
              key={pillar.tag}
              className="rounded-2xl border border-[#F0E6DE] bg-white p-6 shadow-sm"
            >
              <span className="inline-flex w-fit rounded-full bg-[#FFF1E8] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#E85D04]">
                {pillar.tag}
              </span>
              <h3 className="mt-3 text-lg font-extrabold text-[#1A1A1A]">{pillar.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{pillar.body}</p>
            </article>
          ))}
        </section>

        <section className="space-y-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">
              The journey
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#1A1A1A] sm:text-3xl">
              From kitchen to doorstep — the full flow
            </h2>
          </div>

          <ol className="space-y-5">
            {JOURNEY.map((item) => (
              <li
                key={item.step}
                className="relative rounded-2xl border border-[#F0E6DE] bg-white p-6 shadow-sm sm:p-7"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:gap-6">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FFF1E8] text-base font-extrabold text-[#E85D04]">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="text-lg font-extrabold text-[#1A1A1A]">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-700">{item.body}</p>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-500">{item.detail}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="grid items-center gap-8 lg:grid-cols-2">
          <div className="relative aspect-[5/4] overflow-hidden rounded-2xl border border-[#F0E6DE] shadow-sm">
            <Image
              src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&q=80"
              alt="Fresh home-cooked meal ready for pickup"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
          <div className="space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">
              How KitchNazo makes money
            </p>
            <h2 className="text-2xl font-extrabold text-[#1A1A1A] sm:text-3xl">
              A simple, transparent model
            </h2>
            <p className="text-base leading-relaxed text-neutral-700">
              We keep the economics honest. The platform earns a small fee only when an order is
              completed, which means our success is tied directly to the success of the kitchens on
              KitchNazo.
            </p>
            <div className="space-y-4 pt-2">
              {REVENUE_POINTS.map((point) => (
                <div key={point.title}>
                  <h3 className="text-sm font-extrabold text-[#1A1A1A]">{point.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-neutral-600">{point.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-[#F0E6DE] bg-gradient-to-r from-[#1A1A1A] to-[#3D2A1F] px-6 py-10 text-white sm:px-10">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-extrabold sm:text-3xl">Ready to be part of it?</h2>
              <p className="mt-3 text-sm leading-relaxed text-neutral-300 sm:text-base">
                Whether you want to cook, order, or deliver, there&apos;s a place for you on KitchNazo.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <Link
                href="/merchants"
                className="inline-flex items-center justify-center rounded-2xl bg-[#E85D04] px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-[#E85D04]/30 transition-opacity hover:opacity-90"
              >
                Start a kitchen
              </Link>
              <Link
                href="/#kitchens"
                className="inline-flex items-center justify-center rounded-2xl border border-white/25 px-6 py-3.5 text-sm font-bold text-white transition-colors hover:border-white/60"
              >
                Browse kitchens
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
