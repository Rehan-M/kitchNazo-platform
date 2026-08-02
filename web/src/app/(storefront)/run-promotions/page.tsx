import Image from 'next/image';
import Link from 'next/link';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1543353071-873f17a7a088?w=1600&q=80';

const VALUE_STATS = [
  {
    stat: 'New customers',
    title: 'Get discovered faster',
    body: 'A first-order discount lowers the risk of trying something new. Promotions put your kitchen in front of nearby diners who haven’t ordered yet — and give them a reason to tap “order” today.',
  },
  {
    stat: 'Repeat orders',
    title: 'Turn one order into many',
    body: 'A great meal earns a return visit; a well-timed offer guarantees it. Loyalty deals and “order again” incentives keep customers coming back instead of drifting to the next option.',
  },
  {
    stat: 'Fuller schedule',
    title: 'Fill your slow hours',
    body: 'Quiet weekday afternoon? A limited-time deal can smooth out demand, keep your kitchen busy, and turn downtime into revenue instead of idle prep.',
  },
  {
    stat: 'Bigger baskets',
    title: 'Increase order value',
    body: 'Bundle deals and “spend more, save more” thresholds nudge customers toward larger orders — lifting your average ticket and your profit per delivery.',
  },
] as const;

const PROMO_TYPES = [
  {
    title: 'First-order discount',
    body: 'Win over new customers with a percentage or dollar amount off their first order. The most effective way to convert browsers into buyers.',
  },
  {
    title: 'Weekend & off-peak specials',
    body: 'Drive demand exactly when you want it. Feature a signature dish or a time-limited deal to keep orders flowing on slower days.',
  },
  {
    title: 'Bundle & combo deals',
    body: 'Pair a main with a side or drink at a smart price. Customers feel they’re getting value while your average order size grows.',
  },
  {
    title: 'Loyalty & re-order rewards',
    body: 'Thank repeat customers with a little something back. Small, consistent perks build the habit of ordering from your kitchen again and again.',
  },
] as const;

const STEPS = [
  {
    step: '01',
    title: 'Open your dashboard',
    body: 'Head to your merchant dashboard and choose the dish or menu you want to promote.',
  },
  {
    step: '02',
    title: 'Set your offer',
    body: 'Pick the discount, bundle, or reward — and set the dates so the promotion runs exactly when it helps most.',
  },
  {
    step: '03',
    title: 'Go live & track results',
    body: 'Your deal appears in listings and on the Deals page instantly. Watch new orders roll in and adjust anytime.',
  },
] as const;

export default function RunPromotionsPage() {
  return (
    <main className="bg-[#FFF9F5]">
      <section className="relative overflow-hidden">
        <div className="relative h-[280px] w-full sm:h-[360px] lg:h-[420px]">
          <Image
            src={HERO_IMAGE}
            alt="Home kitchen owner preparing a featured promotional dish"
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/35 to-black/20" />
          <div className="absolute inset-0 flex items-end">
            <div className="mx-auto w-full max-w-5xl px-4 pb-10 sm:px-6 lg:px-8 lg:pb-14">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E85D04]">
                Promotions
              </p>
              <h1 className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                Run promotions. Attract more customers. Grow your profit.
              </h1>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-16 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <section className="space-y-5">
          <h2 className="text-2xl font-extrabold text-[#1A1A1A] sm:text-3xl">
            Why promotions are your fastest path to growth
          </h2>
          <p className="text-base leading-relaxed text-neutral-700 sm:text-lg">
            A promotion is one of the most powerful tools a home kitchen has. It lowers the barrier
            for someone to try your food for the first time, rewards the customers who already love
            you, and gives you control over when orders come in. On KitchNazo, setting one up takes
            minutes — and the payoff shows up in your order queue almost immediately.
          </p>
          <p className="text-base leading-relaxed text-neutral-700 sm:text-lg">
            The math is simple: a small, well-timed discount that brings in a new customer is an
            investment, not a cost. That first order becomes a second, a third, and a review that
            brings even more neighbours to your kitchen. Promotions turn one-time diners into regulars
            — and regulars are the foundation of a profitable home kitchen.
          </p>
        </section>

        <section className="grid gap-6 sm:grid-cols-2">
          {VALUE_STATS.map((item) => (
            <article
              key={item.title}
              className="rounded-2xl border border-[#F0E6DE] bg-white p-6 shadow-sm"
            >
              <span className="text-xs font-bold uppercase tracking-wide text-[#E85D04]">
                {item.stat}
              </span>
              <h3 className="mt-2 text-lg font-extrabold text-[#1A1A1A]">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-neutral-600">{item.body}</p>
            </article>
          ))}
        </section>

        <section className="grid items-center gap-8 lg:grid-cols-2">
          <div className="relative aspect-[5/4] overflow-hidden rounded-2xl border border-[#F0E6DE] shadow-sm">
            <Image
              src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&q=80"
              alt="A featured home-cooked meal offered at a promotional price"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
          <div className="space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">
              Value that compounds
            </p>
            <h2 className="text-2xl font-extrabold text-[#1A1A1A] sm:text-3xl">
              A discount today, a loyal customer for months
            </h2>
            <p className="text-base leading-relaxed text-neutral-700">
              The real return on a promotion isn’t the first order — it’s everything that follows. A
              new customer who loves their meal comes back at full price, tells a friend, and leaves a
              review that earns you even more visibility on the map and in search.
            </p>
            <p className="text-base leading-relaxed text-neutral-700">
              Because home kitchens run lean, you have room to be generous with an introductory offer
              and still protect your margins. Promotions let you spend a little to earn a lot — on your
              schedule, on the dishes you choose, for exactly as long as you want.
            </p>
          </div>
        </section>

        <section className="space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">Your toolkit</p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#1A1A1A] sm:text-3xl">
              Promotions you can run on KitchNazo
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            {PROMO_TYPES.map((promo) => (
              <article
                key={promo.title}
                className="rounded-2xl border border-[#F0E6DE] bg-white p-6 shadow-sm"
              >
                <h3 className="text-lg font-extrabold text-[#1A1A1A]">{promo.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600">{promo.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-extrabold text-[#1A1A1A] sm:text-3xl">
            Launch a promotion in three steps
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {STEPS.map((item) => (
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

        <section className="overflow-hidden rounded-2xl border border-[#F0E6DE] bg-gradient-to-r from-[#1A1A1A] to-[#3D2A1F] px-6 py-10 text-white sm:px-10">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-extrabold sm:text-3xl">
                Ready to bring in more orders?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-neutral-300 sm:text-base">
                Set up your first promotion from the merchant dashboard, or see the live deals other
                kitchens are running right now for inspiration.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center rounded-2xl bg-[#E85D04] px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-[#E85D04]/30 transition-opacity hover:opacity-90"
              >
                Set up a promotion
              </Link>
              <Link
                href="/deals"
                className="inline-flex items-center justify-center rounded-2xl border border-white/25 px-6 py-3.5 text-sm font-bold text-white transition-colors hover:border-white/60"
              >
                See live deals
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
