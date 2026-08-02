import { PublicStorefrontShell } from '@/components/public/public-storefront-shell';

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PublicStorefrontShell>{children}</PublicStorefrontShell>;
}
