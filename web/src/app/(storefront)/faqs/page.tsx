import Link from 'next/link';

type QA = { q: string; a: string };
type Category = { id: string; label: string; items: QA[] };

const CATEGORIES: Category[] = [
  {
    id: 'general',
    label: 'Getting started',
    items: [
      {
        q: 'What is KitchNazo?',
        a: 'KitchNazo is a local marketplace that connects home cooks with nearby customers. Independent kitchens list their menus, customers order fresh home-cooked meals, and orders are fulfilled by pickup or local delivery.',
      },
      {
        q: 'How is KitchNazo different from a regular food delivery app?',
        a: 'Instead of restaurants, our kitchens are independent home cooks. Meals are cooked to order in small batches, which usually means fresher food, more variety, and better value than a traditional restaurant order.',
      },
      {
        q: 'Do I need an account to order?',
        a: 'You can browse kitchens and menus without an account, but you’ll need to sign up to place an order, save your address, and track your order history.',
      },
      {
        q: 'Which areas does KitchNazo serve?',
        a: 'Coverage depends on the kitchens active near you. Set your location or open the map view to see which kitchens are currently available in your neighbourhood.',
      },
    ],
  },
  {
    id: 'ordering',
    label: 'Ordering & delivery',
    items: [
      {
        q: 'How do I place an order?',
        a: 'Find a kitchen by searching, filtering by distance, or scanning the map. Open its menu, add dishes to your cart, choose pickup or delivery, and check out securely.',
      },
      {
        q: 'What do the green and red dots mean?',
        a: 'A green dot means a kitchen is open and accepting orders right now. A red dot means it’s currently closed. Status updates live, so what you see is what’s available.',
      },
      {
        q: 'Can I choose pickup instead of delivery?',
        a: 'Yes. At checkout you can choose to pick up your order directly from the kitchen at a time that suits you, or have a local driver deliver it.',
      },
      {
        q: 'How long will my order take?',
        a: 'Each kitchen sets its own prep time, and delivery adds travel time on top. You’ll see an estimate before you order and status updates as your meal is prepared and handed off.',
      },
      {
        q: 'Can I order from a closed kitchen for later?',
        a: 'If a kitchen is closed it isn’t accepting orders at that moment. Check back when its status turns green, or browse other open kitchens nearby.',
      },
    ],
  },
  {
    id: 'payments',
    label: 'Payments & refunds',
    items: [
      {
        q: 'How do I pay?',
        a: 'Payments are handled securely through the platform at checkout — there’s no need for cash handoffs at the door.',
      },
      {
        q: 'What if something is wrong with my order?',
        a: 'If your order arrives late, incomplete, or not as expected, contact our support team. We’ll review the issue and help make it right.',
      },
      {
        q: 'How do refunds work?',
        a: 'Approved refunds are returned to your original payment method. Reach out to support with your order details and we’ll take it from there.',
      },
    ],
  },
  {
    id: 'kitchen-owners',
    label: 'For kitchen owners',
    items: [
      {
        q: 'How do I start selling on KitchNazo?',
        a: 'Apply as a kitchen owner and provide your kitchen address. Once your application is verified and approved, you’ll get a dashboard to build your menu and start receiving orders.',
      },
      {
        q: 'Do I need a commercial kitchen or storefront?',
        a: 'No. KitchNazo is built for home kitchens — no lease, dining room, or commercial build-out required. You cook from the kitchen you already have.',
      },
      {
        q: 'How do I set my hours or pause orders?',
        a: 'Use the open/closed toggle in your dashboard. Flip it open when you’re cooking and closed when you’re at capacity or done for the day — it updates on the map instantly.',
      },
      {
        q: 'How and when do I get paid?',
        a: 'Payments from completed orders are processed through the platform and deposited to you. KitchNazo keeps a small, transparent service fee per order — there are no monthly fees just to list.',
      },
      {
        q: 'Can I run promotions?',
        a: 'Yes. You can create discounts and deals from your dashboard to attract new customers and fill slower hours. See the Promotions page to learn how they help you grow.',
      },
      {
        q: 'What are my responsibilities around food safety?',
        a: 'You’re responsible for preparing food safely and packaging it well. Our Kitchen Owners Handbook covers hygiene, quality, packaging, and on-time delivery best practices.',
      },
    ],
  },
  {
    id: 'drivers',
    label: 'For drivers',
    items: [
      {
        q: 'How do I become a delivery driver?',
        a: 'Apply as a driver through the sign-up flow. Once approved, you can start accepting nearby delivery requests on a schedule that works for you.',
      },
      {
        q: 'How do driver earnings work?',
        a: 'Drivers earn per completed delivery. You choose when to drive, so you can fit deliveries around your own availability.',
      },
      {
        q: 'What should I do to keep food fresh in transit?',
        a: 'Use an insulated delivery bag, keep hot and cold items separated, plan an efficient route, and hand off promptly so meals arrive as fresh as possible.',
      },
    ],
  },
  {
    id: 'account',
    label: 'Account & support',
    items: [
      {
        q: 'How do I update my address or phone number?',
        a: 'Go to your account page and choose Edit profile to update your name, phone number, and delivery address.',
      },
      {
        q: 'How do I change my email or password?',
        a: 'On the Edit profile page, use “Manage email & password.” Changing your email or password includes a quick verification step to keep your account secure.',
      },
      {
        q: 'How do I contact support?',
        a: 'Visit our Contact page and pick the option that fits you — general user, kitchen owner, new merchant, or driver — and the right team will help you out.',
      },
    ],
  },
];

export default function FaqsPage() {
  return (
    <main className="bg-[#FFF9F5]">
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <header className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E85D04]">Q&amp;As</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1A1A1A] sm:text-4xl lg:text-5xl">
            Questions &amp; answers
          </h1>
          <p className="mt-4 text-base leading-relaxed text-neutral-700 sm:text-lg">
            Everything you need to know about ordering, cooking, delivering, payments, and managing
            your account on KitchNazo. Can&apos;t find your answer? Our team is one click away.
          </p>
        </header>

        <nav className="mt-8 flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <a
              key={category.id}
              href={`#${category.id}`}
              className="rounded-full border border-[#F0E6DE] bg-white px-4 py-2 text-sm font-semibold text-neutral-700 transition-colors hover:border-[#E85D04] hover:text-[#E85D04]"
            >
              {category.label}
            </a>
          ))}
        </nav>

        <div className="mt-10 space-y-12">
          {CATEGORIES.map((category) => (
            <section key={category.id} id={category.id} className="scroll-mt-24">
              <h2 className="text-xl font-extrabold text-[#1A1A1A] sm:text-2xl">{category.label}</h2>
              <div className="mt-4 space-y-3">
                {category.items.map((item) => (
                  <details
                    key={item.q}
                    className="group rounded-2xl border border-[#F0E6DE] bg-white px-5 py-4 shadow-sm [&_summary::-webkit-details-marker]:hidden"
                  >
                    <summary className="flex cursor-pointer items-center justify-between gap-4 text-sm font-bold text-[#1A1A1A] sm:text-base">
                      {item.q}
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#F0E6DE] text-lg leading-none text-[#E85D04] transition-transform group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="mt-3 text-sm leading-relaxed text-neutral-600">{item.a}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>

        <section className="mt-14 overflow-hidden rounded-2xl border border-[#F0E6DE] bg-gradient-to-r from-[#1A1A1A] to-[#3D2A1F] px-6 py-10 text-white sm:px-10">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-extrabold sm:text-3xl">Still have questions?</h2>
              <p className="mt-3 text-sm leading-relaxed text-neutral-300 sm:text-base">
                Reach the right team — whether you&apos;re ordering, cooking, or delivering.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-2xl bg-[#E85D04] px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-[#E85D04]/30 transition-opacity hover:opacity-90"
              >
                Contact us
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
