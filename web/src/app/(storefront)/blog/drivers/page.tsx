import Image from 'next/image';
import Link from 'next/link';

const CATEGORIES = ['All', 'Getting Started', 'Earnings', 'On the Road', 'Driver Stories'] as const;

const FEATURED_POST = {
  category: 'Getting Started',
  title: 'Your first week driving with KitchNazo: everything you need to know',
  excerpt:
    'From signing up to your first delivery, here’s how to hit the road with confidence — set your hours, accept orders, and start earning on your own schedule.',
  author: 'Driver Support Team',
  date: 'July 13, 2026',
  readTime: '6 min read',
  image: 'https://images.unsplash.com/photo-1526367790999-0150786686a2?w=1600&q=80',
} as const;

const POSTS = [
  {
    category: 'Earnings',
    title: 'How KitchNazo driver pay works — and how to maximize it',
    excerpt:
      'A clear breakdown of how you earn per delivery, plus practical tips for choosing the right times and zones to boost your take-home.',
    author: 'Driver Support Team',
    date: 'July 7, 2026',
    readTime: '5 min read',
    image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200&q=80',
  },
  {
    category: 'On the Road',
    title: 'Keeping food fresh: delivery bag and handling tips',
    excerpt:
      'Home-cooked meals deserve to arrive hot and intact. Simple habits for packing your bag, planning your route, and protecting every order.',
    author: 'Driver Support Team',
    date: 'June 29, 2026',
    readTime: '4 min read',
    image: 'https://images.unsplash.com/photo-1615996001375-c7ef13294436?w=1200&q=80',
  },
  {
    category: 'Getting Started',
    title: 'Peak hours explained: when demand is highest',
    excerpt:
      'Lunch rushes, dinner waves, and weekend spikes — learn when orders roll in so you can plan your shifts around the busiest times.',
    author: 'Driver Support Team',
    date: 'June 17, 2026',
    readTime: '4 min read',
    image: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=1200&q=80',
  },
  {
    category: 'Driver Stories',
    title: 'Why I drive: a part-time delivery partner shares their routine',
    excerpt:
      'One driver walks us through a typical evening on the road — the flexibility, the neighbourhood connections, and the extra income that adds up.',
    author: 'Community Team',
    date: 'June 5, 2026',
    readTime: '6 min read',
    image: 'https://images.unsplash.com/photo-1532635241-17e820acc59f?w=1200&q=80',
  },
  {
    category: 'On the Road',
    title: 'Smart routing: getting orders there faster with less stress',
    excerpt:
      'Small route habits make a big difference. Tips for grouping pickups, reading the map, and shaving minutes off every trip.',
    author: 'Driver Support Team',
    date: 'May 23, 2026',
    readTime: '4 min read',
    image: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=1200&q=80',
  },
  {
    category: 'Earnings',
    title: 'Five-star deliveries: how great service leads to better earnings',
    excerpt:
      'Friendly, on-time drop-offs earn better ratings — and better ratings mean more orders. Here’s how to make every delivery count.',
    author: 'Driver Support Team',
    date: 'May 10, 2026',
    readTime: '5 min read',
    image: 'https://images.unsplash.com/photo-1543076447-215ad9ba6923?w=1200&q=80',
  },
] as const;

export default function DriversBlogPage() {
  return (
    <main className="bg-[#FFF9F5]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <header className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E85D04]">
            Drivers Blog
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1A1A1A] sm:text-4xl lg:text-5xl">
            Drive, deliver, earn on your terms
          </h1>
          <p className="mt-4 text-base leading-relaxed text-neutral-700 sm:text-lg">
            Tips, earnings guides, and stories for KitchNazo delivery partners. Learn how to make the
            most of every shift while bringing fresh home-cooked meals to your neighbourhood.
          </p>
        </header>

        <div className="mt-8 flex flex-wrap gap-2">
          {CATEGORIES.map((category, index) => (
            <button
              key={category}
              type="button"
              className={
                index === 0
                  ? 'rounded-full bg-[#E85D04] px-4 py-2 text-sm font-semibold text-white'
                  : 'rounded-full border border-[#F0E6DE] bg-white px-4 py-2 text-sm font-semibold text-neutral-700 transition-colors hover:border-[#E85D04] hover:text-[#E85D04]'
              }
            >
              {category}
            </button>
          ))}
        </div>

        <Link
          href="#"
          className="group mt-10 grid overflow-hidden rounded-2xl border border-[#F0E6DE] bg-white shadow-sm transition-shadow hover:shadow-md lg:grid-cols-2"
        >
          <div className="relative min-h-[240px] lg:min-h-[360px]">
            <Image
              src={FEATURED_POST.image}
              alt={FEATURED_POST.title}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
          <div className="flex flex-col justify-center gap-4 p-6 sm:p-8 lg:p-10">
            <span className="inline-flex w-fit rounded-full bg-[#FFF1E8] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#E85D04]">
              {FEATURED_POST.category}
            </span>
            <h2 className="text-2xl font-extrabold leading-tight text-[#1A1A1A] transition-colors group-hover:text-[#E85D04] sm:text-3xl">
              {FEATURED_POST.title}
            </h2>
            <p className="text-base leading-relaxed text-neutral-600">{FEATURED_POST.excerpt}</p>
            <div className="mt-2 flex items-center gap-3 text-sm text-neutral-500">
              <span className="font-semibold text-neutral-700">{FEATURED_POST.author}</span>
              <span aria-hidden>•</span>
              <span>{FEATURED_POST.date}</span>
              <span aria-hidden>•</span>
              <span>{FEATURED_POST.readTime}</span>
            </div>
          </div>
        </Link>

        <section className="mt-12">
          <h2 className="text-xl font-extrabold text-[#1A1A1A] sm:text-2xl">Latest posts</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {POSTS.map((post) => (
              <Link
                key={post.title}
                href="#"
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#F0E6DE] bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="relative aspect-[16/10]">
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-3 p-5">
                  <span className="inline-flex w-fit rounded-full bg-[#FFF1E8] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#E85D04]">
                    {post.category}
                  </span>
                  <h3 className="text-lg font-extrabold leading-snug text-[#1A1A1A] transition-colors group-hover:text-[#E85D04]">
                    {post.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-neutral-600">{post.excerpt}</p>
                  <div className="mt-auto flex items-center gap-2 pt-2 text-xs text-neutral-500">
                    <span className="font-semibold text-neutral-700">{post.author}</span>
                    <span aria-hidden>•</span>
                    <span>{post.date}</span>
                    <span aria-hidden>•</span>
                    <span>{post.readTime}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-14 overflow-hidden rounded-2xl border border-[#F0E6DE] bg-gradient-to-r from-[#1A1A1A] to-[#3D2A1F] px-6 py-10 text-white sm:px-10">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-extrabold sm:text-3xl">Ready to start earning?</h2>
              <p className="mt-3 text-sm leading-relaxed text-neutral-300 sm:text-base">
                Become a KitchNazo delivery partner and earn on a schedule that works for you — deliver
                fresh, home-cooked meals right in your neighbourhood.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <Link
                href="/apply/driver"
                className="inline-flex items-center justify-center rounded-2xl bg-[#E85D04] px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-[#E85D04]/30 transition-opacity hover:opacity-90"
              >
                Become a Driver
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
