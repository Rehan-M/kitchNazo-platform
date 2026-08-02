import Link from 'next/link';

const AUDIENCE_CARDS = [
  {
    tag: 'General users',
    title: 'Ordering & account help',
    body: 'Questions about an order, a refund, your account, or how KitchNazo works? Our support team is here to help you get a great meal.',
    email: 'support@kitchnazo.com',
    cta: { label: 'Visit Help Center', href: '/help' },
  },
  {
    tag: 'Kitchen owners',
    title: 'Running your kitchen',
    body: 'Already a merchant? Get help with your menu, orders, payouts, promotions, or your kitchen dashboard.',
    email: 'merchants@kitchnazo.com',
    cta: { label: 'Open dashboard', href: '/dashboard' },
  },
  {
    tag: 'New merchants',
    title: 'Start selling with us',
    body: 'Thinking about turning your kitchen into a business? Learn how the model works and apply to join.',
    email: 'join@kitchnazo.com',
    cta: { label: 'Become a merchant', href: '/merchants' },
  },
  {
    tag: 'Drivers',
    title: 'Delivery partner support',
    body: 'Questions about deliveries, earnings, or signing up to drive? Our driver team has your back on the road.',
    email: 'drivers@kitchnazo.com',
    cta: { label: 'Become a driver', href: '/apply/driver' },
  },
] as const;

const INQUIRY_TYPES = [
  'General user — ordering or account help',
  'Kitchen owner — I already sell on KitchNazo',
  'New merchant — I want to start selling',
  'Driver — delivery or sign-up question',
  'Press or partnership',
  'Something else',
] as const;

const QUICK_INFO = [
  { label: 'Support hours', value: 'Mon–Sun, 9:00 AM – 9:00 PM (ET)' },
  { label: 'General email', value: 'hello@kitchnazo.com' },
  { label: 'Phone', value: '(905) 555-0134' },
  { label: 'Head office', value: 'Hamilton, Ontario, Canada' },
] as const;

export default function ContactPage() {
  return (
    <main className="bg-[#FFF9F5]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <header className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E85D04]">Contact Us</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1A1A1A] sm:text-4xl lg:text-5xl">
            We&apos;re here to help — whoever you are
          </h1>
          <p className="mt-4 text-base leading-relaxed text-neutral-700 sm:text-lg">
            Whether you&apos;re ordering dinner, running a home kitchen, thinking about joining as a
            merchant, or delivering meals across the neighbourhood, pick the option that fits you and
            we&apos;ll point you to the right team.
          </p>
        </header>

        <section className="mt-10 grid gap-6 sm:grid-cols-2">
          {AUDIENCE_CARDS.map((card) => (
            <article
              key={card.tag}
              className="flex flex-col rounded-2xl border border-[#F0E6DE] bg-white p-6 shadow-sm"
            >
              <span className="inline-flex w-fit rounded-full bg-[#FFF1E8] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#E85D04]">
                {card.tag}
              </span>
              <h2 className="mt-3 text-lg font-extrabold text-[#1A1A1A]">{card.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{card.body}</p>
              <a
                href={`mailto:${card.email}`}
                className="mt-4 text-sm font-semibold text-[#E85D04] hover:underline"
              >
                {card.email}
              </a>
              <Link
                href={card.cta.href}
                className="mt-4 inline-flex w-fit items-center justify-center rounded-xl border border-[#F0E6DE] bg-[#FFF9F5] px-4 py-2.5 text-sm font-bold text-neutral-800 transition-colors hover:border-[#E85D04]/40 hover:text-[#E85D04]"
              >
                {card.cta.label}
              </Link>
            </article>
          ))}
        </section>

        <section className="mt-12 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div className="rounded-2xl border border-[#F0E6DE] bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-extrabold text-[#1A1A1A]">Send us a message</h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600">
              Fill out the form and the right team will get back to you, usually within one business day.
            </p>

            <form className="mt-6 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="block text-sm font-semibold text-neutral-800">
                    Full name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    className="mt-2 w-full rounded-xl border border-[#F0E6DE] bg-[#FFF9F5] px-4 py-3 text-sm text-neutral-800 focus:border-[#E85D04] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-neutral-800">
                    Email address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    className="mt-2 w-full rounded-xl border border-[#F0E6DE] bg-[#FFF9F5] px-4 py-3 text-sm text-neutral-800 focus:border-[#E85D04] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="inquiryType" className="block text-sm font-semibold text-neutral-800">
                  I am a…
                </label>
                <select
                  id="inquiryType"
                  name="inquiryType"
                  required
                  defaultValue=""
                  className="mt-2 w-full rounded-xl border border-[#F0E6DE] bg-[#FFF9F5] px-4 py-3 text-sm text-neutral-800 focus:border-[#E85D04] focus:outline-none"
                >
                  <option value="" disabled>
                    Select the option that fits you
                  </option>
                  {INQUIRY_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="subject" className="block text-sm font-semibold text-neutral-800">
                  Subject
                </label>
                <input
                  id="subject"
                  name="subject"
                  type="text"
                  required
                  className="mt-2 w-full rounded-xl border border-[#F0E6DE] bg-[#FFF9F5] px-4 py-3 text-sm text-neutral-800 focus:border-[#E85D04] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-semibold text-neutral-800">
                  How can we help?
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows={5}
                  className="mt-2 w-full rounded-xl border border-[#F0E6DE] bg-[#FFF9F5] px-4 py-3 text-sm text-neutral-800 focus:border-[#E85D04] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-2xl bg-[#E85D04] px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-[#E85D04]/30 transition-opacity hover:opacity-90"
              >
                Send message
              </button>
            </form>
          </div>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-[#F0E6DE] bg-white p-6 shadow-sm">
              <h2 className="text-lg font-extrabold text-[#1A1A1A]">Reach us directly</h2>
              <dl className="mt-4 space-y-4">
                {QUICK_INFO.map((info) => (
                  <div key={info.label}>
                    <dt className="text-xs font-bold uppercase tracking-wide text-[#E85D04]">
                      {info.label}
                    </dt>
                    <dd className="mt-1 text-sm text-neutral-700">{info.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-2xl border border-[#F0E6DE] bg-gradient-to-br from-[#1A1A1A] to-[#3D2A1F] p-6 text-white shadow-sm">
              <h2 className="text-lg font-extrabold">Looking for quick answers?</h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-300">
                Many questions are answered in our Help Center and Q&amp;As before you even need to reach out.
              </p>
              <div className="mt-4 flex flex-col gap-3">
                <Link
                  href="/help"
                  className="inline-flex items-center justify-center rounded-xl bg-[#E85D04] px-4 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
                >
                  Help Center
                </Link>
                <Link
                  href="/faqs"
                  className="inline-flex items-center justify-center rounded-xl border border-white/25 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:border-white/60"
                >
                  Browse Q&amp;As
                </Link>
              </div>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}
