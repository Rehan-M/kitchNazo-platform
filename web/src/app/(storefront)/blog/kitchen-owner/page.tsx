import Image from 'next/image';
import Link from 'next/link';
import { HygieneSafetyPrerequisite } from '@/components/hygiene-safety-prerequisite';

const CATEGORIES = ['All', 'Getting Started', 'Growth Tips', 'Operations', 'Success Stories'] as const;

const FEATURED_POST = {
  category: 'Getting Started',
  title: 'From home cook to home kitchen: launching your business on KitchNazo',
  excerpt:
    'You already know how to cook — now let’s turn that talent into orders. This guide walks you through setting up your kitchen, pricing your menu, and landing your first customers.',
  author: 'Merchant Success Team',
  date: 'July 12, 2026',
  readTime: '7 min read',
  image: 'https://images.unsplash.com/photo-1556910103-1c963890d4c2?w=1600&q=80',
} as const;

const POSTS = [
  {
    category: 'Growth Tips',
    title: 'Menu photos that sell: a home cook’s guide to food photography',
    excerpt:
      'You don’t need a studio. With natural light and a few simple tricks, your phone can make every dish look irresistible on your listing.',
    author: 'Merchant Success Team',
    date: 'July 6, 2026',
    readTime: '5 min read',
    image: 'https://images.unsplash.com/photo-1466637574441-749b8f19452f?w=1200&q=80',
  },
  {
    category: 'Operations',
    title: 'Open, closed, and everything in between: managing your kitchen hours',
    excerpt:
      'Use live open/close status to cook when it suits you. Here’s how to set hours that protect your time while keeping customers happy.',
    author: 'Product Team',
    date: 'June 28, 2026',
    readTime: '4 min read',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80',
  },
  {
    category: 'Growth Tips',
    title: 'Pricing your dishes for profit without scaring off customers',
    excerpt:
      'Cover your ingredients and time while staying competitive. A simple framework for pricing home-cooked meals with confidence.',
    author: 'Merchant Success Team',
    date: 'June 16, 2026',
    readTime: '6 min read',
    image: 'https://images.unsplash.com/photo-1554998171-89445e31c52b?w=1200&q=80',
  },
  {
    category: 'Success Stories',
    title: 'How one weekend kitchen grew a loyal neighbourhood following',
    excerpt:
      'A behind-the-scenes look at how a part-time cook built repeat customers, five-star reviews, and a waitlist — all from a home kitchen.',
    author: 'Community Team',
    date: 'June 4, 2026',
    readTime: '6 min read',
    image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&q=80',
  },
  {
    category: 'Operations',
    title: 'Running promotions that bring customers back',
    excerpt:
      'First-order discounts, weekend specials, and bundle deals — when (and how) to use promotions to grow orders without hurting margins.',
    author: 'Merchant Success Team',
    date: 'May 21, 2026',
    readTime: '4 min read',
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&q=80',
  },
  {
    category: 'Getting Started',
    title: 'Food safety and packaging basics for home kitchens',
    excerpt:
      'Keep your food fresh and your customers safe. Practical tips on handling, storage, and packaging that travels well.',
    author: 'Merchant Success Team',
    date: 'May 8, 2026',
    readTime: '5 min read',
    image: 'https://images.unsplash.com/photo-1606787366850-de6330128bfc?w=1200&q=80',
  },
] as const;

export default function KitchenOwnerBlogPage() {
  return (
    <main className="bg-[#FFF9F5]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <header className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E85D04]">
            Kitchen Owner Blog
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1A1A1A] sm:text-4xl lg:text-5xl">
            Grow your home kitchen business
          </h1>
          <p className="mt-4 text-base leading-relaxed text-neutral-700 sm:text-lg">
            Playbooks, tips, and success stories for KitchNazo merchants. Learn how to attract customers,
            run your kitchen smoothly, and turn your cooking into steady income.
          </p>
        </header>

        <div className="mt-8">
          <HygieneSafetyPrerequisite />
        </div>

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
              <h2 className="text-2xl font-extrabold sm:text-3xl">Ready to start cooking for your community?</h2>
              <p className="mt-3 text-sm leading-relaxed text-neutral-300 sm:text-base">
                Join KitchNazo as a merchant and start receiving orders from neighbours near you — no
                storefront required.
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
                href="/merchants"
                className="inline-flex items-center justify-center rounded-2xl border border-white/25 px-6 py-3.5 text-sm font-bold text-white transition-colors hover:border-white/60"
              >
                How it works
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
