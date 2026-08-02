import Image from 'next/image';
import Link from 'next/link';

const CATEGORIES = ['All', 'Ordering Tips', 'Foodie Guides', 'Home Cooks', 'Healthy Eating'] as const;

const FEATURED_POST = {
  category: 'Foodie Guides',
  title: 'The eater’s guide to home kitchens: how to order like a local',
  excerpt:
    'From finding hidden-gem cooks near you to timing your order for the freshest pickup, here’s everything you need to get the most out of KitchNazo as a customer.',
  author: 'The KitchNazo Team',
  date: 'July 11, 2026',
  readTime: '6 min read',
  image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1600&q=80',
} as const;

const POSTS = [
  {
    category: 'Ordering Tips',
    title: 'Fresh, fast, or both? How to pick the right kitchen for tonight',
    excerpt:
      'Use the map, radius filter, and live open/closed status to find a kitchen that fits your schedule — and your cravings.',
    author: 'Community Team',
    date: 'July 5, 2026',
    readTime: '4 min read',
    image: 'https://images.unsplash.com/photo-1466637574441-749b8f19452f?w=1200&q=80',
  },
  {
    category: 'Foodie Guides',
    title: '10 comfort dishes you can only find in a home kitchen',
    excerpt:
      'Slow-cooked stews, family-recipe biryani, grandma’s dumplings — the meals big chains never put on a menu.',
    author: 'Community Team',
    date: 'June 27, 2026',
    readTime: '5 min read',
    image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&q=80',
  },
  {
    category: 'Home Cooks',
    title: 'Meet your neighbour: the cook behind your favourite weekend meal',
    excerpt:
      'We sat down with a few home cooks to hear why they started, what they love making, and the stories behind their signature dishes.',
    author: 'Community Team',
    date: 'June 15, 2026',
    readTime: '6 min read',
    image: 'https://images.unsplash.com/photo-1556910103-1c963890d4c2?w=1200&q=80',
  },
  {
    category: 'Healthy Eating',
    title: 'Eating well without cooking: fresh home meals for busy weeks',
    excerpt:
      'Home kitchens cook to order in small batches — which makes it easier to eat fresh, balanced meals even on your busiest days.',
    author: 'The KitchNazo Team',
    date: 'June 3, 2026',
    readTime: '4 min read',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1200&q=80',
  },
  {
    category: 'Ordering Tips',
    title: 'How pickup and delivery work on KitchNazo',
    excerpt:
      'A quick walkthrough of placing an order, tracking it, and choosing between grabbing it yourself or having a driver bring it over.',
    author: 'Product Team',
    date: 'May 22, 2026',
    readTime: '3 min read',
    image: 'https://images.unsplash.com/photo-1526367790999-0150786686a2?w=1200&q=80',
  },
  {
    category: 'Foodie Guides',
    title: 'A taste of the neighbourhood: flavours from around the world, next door',
    excerpt:
      'One of the best parts of home kitchens is the diversity. Here’s how to explore cuisines from cooks right in your community.',
    author: 'Community Team',
    date: 'May 9, 2026',
    readTime: '5 min read',
    image: 'https://images.unsplash.com/photo-1606787366850-de6330128bfc?w=1200&q=80',
  },
] as const;

export default function UserBlogPage() {
  return (
    <main className="bg-[#FFF9F5]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <header className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E85D04]">
            User Blog
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1A1A1A] sm:text-4xl lg:text-5xl">
            Eat better, order smarter
          </h1>
          <p className="mt-4 text-base leading-relaxed text-neutral-700 sm:text-lg">
            Tips, guides, and stories for food lovers. Discover how to find the best home kitchens near
            you, what to order, and the neighbours cooking it all up.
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
              <h2 className="text-2xl font-extrabold sm:text-3xl">Hungry for more?</h2>
              <p className="mt-3 text-sm leading-relaxed text-neutral-300 sm:text-base">
                Get new foodie guides, kitchen spotlights, and ordering tips delivered to your inbox.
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
