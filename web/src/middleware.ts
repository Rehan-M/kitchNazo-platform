import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

const isPublicRoute = createRouteMatcher([
  '/',
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/unauthorized',
  '/apply(.*)',
  '/kitchen(.*)',
  '/deals',
  '/run-promotions',
  '/about',
  '/contact',
  '/learning-center',
  '/kitchen-owners-handbook',
  '/faqs',
  '/privacy',
  '/merchants',
  '/blog(.*)',
  '/account(.*)',
]);

const isAdminRoute = createRouteMatcher(['/admin(.*)']);

export default clerkMiddleware(async (auth, request) => {
  if (!isPublicRoute(request)) {
    await auth.protect();
  }

  if (isAdminRoute(request)) {
    const isDevMode = process.env.NEXT_PUBLIC_ADMIN_DEV_MODE === 'true';

    if (!isDevMode) {
      const { sessionClaims } = await auth();
      const metadata = sessionClaims?.metadata as { role?: string } | undefined;
      const role = metadata?.role;

      if (role !== 'admin') {
        return NextResponse.redirect(new URL('/unauthorized', request.url));
      }
    }
  }
});

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
