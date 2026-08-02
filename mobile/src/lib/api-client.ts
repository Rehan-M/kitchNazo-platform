import { API_URL } from '@/constants/config';

const DEFAULT_TIMEOUT_MS = 30_000;

export class ApiRequestError extends Error {
  constructor(
    message: string,
    readonly cause?: unknown,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

export function isNetworkError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);

  return (
    message.includes('ConnectException') ||
    message.includes('Network request failed') ||
    message.includes('Failed to fetch') ||
    message.includes('fetch failed') ||
    message.includes('Aborted') ||
    (error instanceof TypeError && message.includes('Network'))
  );
}

export function formatApiError(error: unknown): string {
  if (error instanceof ApiRequestError) {
    return error.message;
  }

  const message = error instanceof Error ? error.message : String(error);

  if (isNetworkError(error)) {
    return `Cannot reach the server at ${API_URL}. Make sure the backend is running (npm run start:dev in backend/) and your phone/emulator can reach ${API_URL.replace('/api', '')}.`;
  }

  return message;
}

export async function apiFetch(
  path: string,
  init?: RequestInit,
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(`${API_URL}${path}`, {
      ...init,
      signal: controller.signal,
    });
  } catch (error) {
    if (controller.signal.aborted) {
      throw new ApiRequestError(
        `Request timed out after ${timeoutMs / 1000}s while calling ${API_URL}${path}`,
        error,
      );
    }

    throw new ApiRequestError(
      `Network request failed for ${API_URL}${path}`,
      error,
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
