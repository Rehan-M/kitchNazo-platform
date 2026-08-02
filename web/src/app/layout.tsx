import { AIChatWidget } from '@/components/ai-chat-widget';
import { Footer } from '@/components/layout/footer';
import { ClerkProvider } from '@clerk/nextjs';
import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'KitcheNazo — Kitchen Dashboard',
  description: 'Merchant command center for kitchen order and menu management',
  icons: {
    icon: '/brand/logo4.png',
    apple: '/brand/logo4.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html
        lang="en"
        className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      >
        <body className="flex min-h-full flex-col">
          <div className="flex-1">{children}</div>
          <Footer />
          <AIChatWidget />
        </body>
      </html>
    </ClerkProvider>
  );
}
