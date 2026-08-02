import { BrandLogo } from '@/components/brand-logo';
import Link from 'next/link';

const FOOTER_SECTIONS = [
  {
    heading: 'Know Us',
    links: [
      { label: 'About Us', href: '/about' },
      { label: 'Merchants', href: '/merchants' },
      { label: 'Company Blog', href: '/blog/company' },
      { label: 'User Blog', href: '/blog/user' },
      { label: 'Kitchen Owner Blog', href: '/blog/kitchen-owner' },
      { label: 'Drivers Blog', href: '/blog/drivers' },
      { label: 'Promotions', href: '/run-promotions' },
      { label: 'Contact Us', href: '/contact' },
    ],
  },
  {
    heading: 'Help',
    links: [
      { label: 'Your Account', href: '/account' },
      { label: 'Your Order History', href: '#' },
      { label: 'Help', href: '#' },
    ],
  },
  {
    heading: 'Business Proposals',
    links: [
      { label: 'Become a Kitchen Driver', href: '/apply/driver' },
      { label: 'KitchNazo Merchant', href: '/apply/kitchen-owner' },
    ],
  },
  {
    heading: 'Resources',
    links: [
      { label: 'Learning Center', href: '/learning-center' },
      { label: 'Kitchen Owners Handbook', href: '/kitchen-owners-handbook' },
      { label: 'Q&As', href: '/faqs' },
      { label: 'Privacy Policy', href: '/privacy' },
    ],
  },
] as const;

const SOCIAL_LINKS = [
  { label: 'Facebook', href: '#', path: 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z' },
  {
    label: 'Instagram',
    href: '#',
    path: 'M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z M17.5 6.5h.01',
  },
  {
    label: 'X',
    href: '#',
    path: 'M4 4l11.733 16h4.267l-11.733-16z M4 20l6.768-6.768 M20 4l-6.768 6.768',
  },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-[#F8F9FA] text-[#334155]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {FOOTER_SECTIONS.map((section) => (
            <div key={section.heading}>
              <h2 className="text-sm font-bold tracking-wide text-slate-800 sm:text-base">
                {section.heading}
              </h2>
              <ul className="mt-4 space-y-2.5">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-[#334155] transition-colors hover:text-[#E85D04]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-8 sm:flex-row">
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-center">
            <BrandLogo variant="full" size="md" />
            <p className="text-sm text-slate-500">Copyright KitchNazo © 2026</p>
          </div>

          <div className="flex items-center gap-3">
            {SOCIAL_LINKS.map((social) => (
              <Link
                key={social.label}
                href={social.href}
                aria-label={social.label}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition-colors hover:border-[#E85D04]/40 hover:text-[#E85D04]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                  aria-hidden
                >
                  <path d={social.path} />
                </svg>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
