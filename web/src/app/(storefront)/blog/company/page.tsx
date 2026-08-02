import Image from 'next/image';
import Link from 'next/link';

const CATEGORIES = ['All', 'Company News', 'Product', 'Community', 'Culture'] as const;

const FEATURED_POST = {
  category: 'Company News',
  title: 'Why we built KitchNazo: the case for the home kitchen economy',
  excerpt:
    'Restaurants aren’t the only place great food comes from. We’re building a marketplace that turns everyday home cooks into thriving local businesses — here’s the story behind it and where we’re headed next.',
  author: 'The KitchNazo Team',
  date: 'July 10, 2026',
  readTime: '6 min read',
  image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1600&q=80',
} as const;

const POSTS = [
  {
    category: 'Product',
    title: 'Open when you are: introducing live kitchen status',
    excerpt:
      'Merchants can now flip their kitchen open or closed in one tap, and customers see it instantly on the map. Here’s how the feature works under the hood.',
    author: 'Product Team',
    date: 'July 2, 2026',
    readTime: '4 min read',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80',
  },
  {
    category: 'Community',
    title: 'Meet the cooks: five neighbourhood kitchens to try this month',
    excerpt:
      'From weekend biryani specialists to a dessert maker with a cult following, these home kitchens are redefining what local delivery tastes like.',
    author: 'Community Team',
    date: 'June 24, 2026',
    readTime: '5 min read',
    image: 'https://images.unsplash.com/photo-1466637574441-749b8f19452f?w=1200&q=80',
  },
  {
    category: 'Company News',
    title: 'KitchNazo expands to more Hamilton neighbourhoods',
    excerpt:
      'More cooks, more coverage, more fresh meals within reach. We’re growing our map — and we want your kitchen on it.',
    author: 'The KitchNazo Team',
    date: 'June 12, 2026',
    readTime: '3 min read',
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&q=80',
  },
  {
    category: 'Culture',
    title: 'The economics of eating local: where your order money really goes',
    excerpt:
      'Without dining rooms and heavy overhead, home kitchens put more of every dollar back into ingredients and the cook. We break down the numbers.',
    author: 'The KitchNazo Team',
    date: 'May 30, 2026',
    readTime: '7 min read',
    image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&q=80',
  },
  {
    category: 'Product',
    title: 'A smarter map: how we help you discover kitchens nearby',
    excerpt:
      'Search, radius filtering, and real-time availability — a look at the discovery tools that connect hungry neighbours with the right kitchen.',
    author: 'Product Team',
    date: 'May 18, 2026',
    readTime: '4 min read',
    image: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=1200&q=80',
  },
  {
    category: 'Community',
    title: 'From side hustle to full-time kitchen: three merchant stories',
    excerpt:
      'What happens when a passion for cooking meets a steady stream of local orders? These three merchants show what’s possible.',
    author: 'Community Team',
    date: 'May 4, 2026',
    readTime: '6 min read',
    image: 'https://images.unsplash.com/photo-1556910103-1c963890d4c2?w=1200&q=80',
  },
] as const;

export default function CompanyBlogPage() {
  return (
    <main className="bg-[#FFF9F5]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <header className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E85D04]">
            Company Blog
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1A1A1A] sm:text-4xl lg:text-5xl">
            Stories from the KitchNazo kitchen
          </h1>
          <p className="mt-4 text-base leading-relaxed text-neutral-700 sm:text-lg">
            News, product updates, and the people behind the home kitchen movement. A behind-the-scenes
            look at how we&apos;re building a fresher, more local way to eat.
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
              <h2 className="text-2xl font-extrabold sm:text-3xl">Never miss a story</h2>
              <p className="mt-3 text-sm leading-relaxed text-neutral-300 sm:text-base">
                Get company news, new kitchen spotlights, and product updates delivered to your inbox.
              </p>
            </div>
            <form className="flex w-full max-w-md shrink-0 flex-col gap-3 sm:flex-row">
              <input
                type="email"
                required
                placeholder="you@example.com"
                aria-label="Email address"
                className="w-full rounded-2xl border border-white/20 bg-white/10 px-4 py-3.5 text-sm text-white placeholder:text-neutral-400 focus:border-[#E85D04] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-2xl bg-[#E85D04] px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-[#E85D04]/30 transition-opacity hover:opacity-90"
              >
                Subscribe
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
