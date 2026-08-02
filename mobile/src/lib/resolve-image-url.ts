import { API_BASE_URL } from '@/constants/config';

/** Rewrites localhost upload URLs so the phone can load images from your dev machine. */
export function resolveKitchenImageUrl(
  url: string | null | undefined,
): string | null {
  if (!url?.trim()) return null;

  try {
    const parsed = new URL(url);

    if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
      return `${API_BASE_URL}${parsed.pathname}`;
    }

    return url;
  } catch {
    return url;
  }
}
