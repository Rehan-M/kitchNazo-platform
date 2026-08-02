import type { KitchenImagesProfile } from '@/types/kitchen-images';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ?? 'http://localhost:3000';

async function getAuthHeaders(
  getToken: () => Promise<string | null>,
): Promise<HeadersInit> {
  const token = await getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function fetchKitchenImages(
  kitchenId: string,
  getToken: () => Promise<string | null>,
): Promise<KitchenImagesProfile | null> {
  const headers = await getAuthHeaders(getToken);
  const response = await fetch(
    `${API_BASE_URL}/api/kitchen/images?kitchenId=${encodeURIComponent(kitchenId)}`,
    { headers, cache: 'no-store' },
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch kitchen images (${response.status})`);
  }

  const data = (await response.json()) as KitchenImagesProfile[];
  return data[0] ?? null;
}

export async function updateKitchenImages(
  kitchenId: string,
  kitchenImages: string[],
  mainImageUrl: string | null,
  getToken: () => Promise<string | null>,
): Promise<KitchenImagesProfile> {
  const headers = await getAuthHeaders(getToken);
  const response = await fetch(`${API_BASE_URL}/api/kitchen/images`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({ kitchenId, kitchenImages, mainImageUrl }),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Failed to update kitchen images (${response.status}): ${message}`);
  }

  return response.json() as Promise<KitchenImagesProfile>;
}

export async function uploadKitchenPhoto(
  file: File,
  getToken: () => Promise<string | null>,
): Promise<string> {
  const token = await getToken();
  const formData = new FormData();
  formData.append('file', file);

  const backendResponse = await fetch(`${API_BASE_URL}/api/kitchen/images/upload`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });

  if (backendResponse.ok) {
    const data: { url: string } = await backendResponse.json();
    return data.url;
  }

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (cloudName && uploadPreset) {
    const cloudFormData = new FormData();
    cloudFormData.append('file', file);
    cloudFormData.append('upload_preset', uploadPreset);

    const cloudResponse = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      { method: 'POST', body: cloudFormData },
    );

    if (cloudResponse.ok) {
      const data: { secure_url: string } = await cloudResponse.json();
      return data.secure_url;
    }

    const message = await cloudResponse.text();
    throw new Error(`Cloudinary upload failed (${cloudResponse.status}): ${message}`);
  }

  const backendMessage = await backendResponse.text();
  throw new Error(
    backendMessage || `Upload failed (${backendResponse.status}). Is the backend running?`,
  );
}
