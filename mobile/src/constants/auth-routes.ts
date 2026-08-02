/**
 * Routes that require an authenticated Clerk session.
 */
const PROTECTED_ROOT_SEGMENTS = new Set([
  'checkout',
  'orders',
  'order-tracking',
  'order-confirmed',
  'help',
]);

export function isProtectedRoute(segments: string[]): boolean {
  const root = segments[0];

  if (!root) {
    return false;
  }

  return PROTECTED_ROOT_SEGMENTS.has(root);
}

export function isAuthRoute(segments: string[]): boolean {
  return segments[0] === '(auth)';
}
