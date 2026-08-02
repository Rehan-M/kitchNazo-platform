import Image from 'next/image';
import Link from 'next/link';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1556910103-1c963890d4c2?w=1600&q=80';

const SECTION_IMAGES = [
  {
    src: 'https://images.unsplash.com/photo-1466637574441-749b8f19452f?w=1200&q=80',
    alt: 'Fresh ingredients prepared in a home kitchen',
    caption: 'Real ingredients. Real kitchens. Real care.',
  },
  {
    src: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&q=80',
    alt: 'Homemade meal plated fresh for pickup',
    caption: 'Meals made to order — not sitting under a heat lamp.',
  },
  {
    src: 'https://images.unsplash.com/photo-1606787366850-de6330128bfc?w=1200&q=80',
    alt: 'Home cook preparing a fresh dish',
    caption: 'Support local cooks. Discover flavours you won\'t find on a chain menu.',
  },
] as const;

const BENEFITS = [
  {
    title: 'Fresher by design',
    body: 'Home kitchens cook when you order. That means fewer reheated trays and more meals that still taste like they just left the stove — the way food is meant to be enjoyed.',
  },
  {
    title: 'Better value',
    body: 'Without restaurant overhead — dining rooms, large staffs, and premium rents — home kitchens can offer generous portions and honest pricing. You pay for the food, not the furniture.',
  },
  {
    title: 'Flexible for every schedule',
    body: 'Order for lunch, dinner, or a late pick-up when it suits you. Independent kitchens on KitcheNazo adapt to neighbourhood life, so you get more choice without the wait of a crowded dining room.',
  },
] as const;

export default function AboutUsPage() {
  return (
    <main className="bg-[#FFF9F5]">
      <section className="relative overflow-hidden">
        <div className="relative h-[280px] w-full sm:h-[360px] lg:h-[420px]">
          <Image
            src={HERO_IMAGE}
            alt="Home cook preparing fresh food in a kitchen"
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/35 to-black/20" />
          <div className="absolute inset-0 flex items-end">
            <div className="mx-auto w-full max-w-5xl px-4 pb-10 sm:px-6 lg:px-8 lg:pb-14">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E85D04]">
                About KitcheNazo
              </p>
              <h1 className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                Food from real homes — closer, fresher, and made with care
              </h1>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-16 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <section className="space-y-5">
          <h2 className="text-2xl font-extrabold text-[#1A1A1A] sm:text-3xl">
            Why home kitchens beat the usual restaurant order
          </h2>
          <p className="text-base leading-relaxed text-neutral-700 sm:text-lg">
            KitcheNazo was built around a simple idea: great food doesn&apos;t only come from
            storefronts with neon signs. Across Hamilton and nearby neighbourhoods, talented cooks
            are already preparing the meals their families and friends love — and we connect those
            kitchens to people who want something more personal than a standard restaurant delivery.
          </p>
          <p className="text-base leading-relaxed text-neutral-700 sm:text-lg">
            When you order from a restaurant, you&apos;re often paying for ambience, large teams, and
            commercial space. Home kitchens cut through that. They focus on recipes, ingredients,
            and hospitality. The result is food that feels familiar, generous, and made for real
            life — not for a menu that has to please every tourist walking past the door.
          </p>
        </section>

        <section className="grid gap-6 sm:grid-cols-3">
          {SECTION_IMAGES.map((image) => (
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
        </section>

        <section className="grid gap-6 md:grid-cols-3">
          {BENEFITS.map((benefit) => (
            <article
              key={benefit.title}
              className="rounded-2xl border border-[#F0E6DE] bg-white p-6 shadow-sm"
            >
              <h3 className="text-lg font-extrabold text-[#1A1A1A]">{benefit.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-neutral-600">{benefit.body}</p>
            </article>
          ))}
        </section>

        <section className="grid items-center gap-8 lg:grid-cols-2">
          <div className="relative aspect-[5/4] overflow-hidden rounded-2xl border border-[#F0E6DE] shadow-sm">
            <Image
              src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&q=80"
              alt="Family-style homemade meal shared at the table"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
          <div className="space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">
              A better way to order
            </p>
            <h2 className="text-2xl font-extrabold text-[#1A1A1A] sm:text-3xl">
              Freshness you can taste, prices that make sense
            </h2>
            <p className="text-base leading-relaxed text-neutral-700">
              Restaurant kitchens often prepare in bulk for rush hours. Home kitchens cook in
              smaller batches — often dish by dish — so vegetables stay crisp, spices stay vivid,
              and breads and sides arrive closer to how they were meant to be served.
            </p>
            <p className="text-base leading-relaxed text-neutral-700">
              That smaller scale also means more flexibility. Want a culture-specific specialty,
              a weekday comfort meal, or something that reminds you of home? Independent cooks can
              adapt faster than a large restaurant locked into a fixed menu and cost structure.
            </p>
            <p className="text-base leading-relaxed text-neutral-700">
              And because many of our partners cook from their own kitchens, they keep overhead
              lean. That cost-effectiveness shows up on your bill — without compromising on
              quality, portion size, or the care that goes into every order.
            </p>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-[#F0E6DE] bg-white shadow-sm">
          <div className="grid lg:grid-cols-2">
            <div className="relative min-h-[240px] lg:min-h-full">
              <Image
                src="https://images.unsplash.com/photo-1556911220-bff31c812dba?w=1200&q=80"
                alt="Home kitchen workspace with fresh produce"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
            <div className="space-y-4 p-6 sm:p-8 lg:p-10">
              <h2 className="text-2xl font-extrabold text-[#1A1A1A]">Built for our neighbourhoods</h2>
              <p className="text-base leading-relaxed text-neutral-700">
                KitcheNazo isn&apos;t trying to replace every restaurant. We&apos;re opening another
                door — one that celebrates the cooks already in your community and gives customers
                a fresher, more flexible, more affordable way to eat well.
              </p>
              <p className="text-base leading-relaxed text-neutral-700">
                Whether you&apos;re discovering a new biryani specialist two streets over or
                supporting a neighbour who finally listed their signature desserts, every order
                helps keep local kitchen entrepreneurship thriving.
              </p>
              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <Link
                  href="/#kitchens"
                  className="inline-flex items-center justify-center rounded-xl bg-[#E85D04] px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"
                >
                  Browse kitchens
                </Link>
                <Link
                  href="/apply"
                  className="inline-flex items-center justify-center rounded-xl border border-[#F0E6DE] bg-[#FFF9F5] px-5 py-3 text-sm font-bold text-neutral-800 transition-colors hover:border-[#E85D04]/40"
                >
                  Become a partner
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
