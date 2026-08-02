const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ?? 'http://localhost:3000';

export const CUISINE_TYPES = [
  'Indian',
  'Chinese',
  'Mexican',
  'Italian',
  'Middle Eastern',
  'American',
  'Other',
] as const;

export type CuisineType = (typeof CUISINE_TYPES)[number];

export type KitchenSetupInput = {
  kitchenId: string;
  cuisineType: string;
  menuStructure: string[];
  activePromotions: string[];
  logoFile?: File | null;
  bannerFile?: File | null;
};

function parseErrorMessage(body: string, fallback: string): string {
  let message = body;

  try {
    const parsed = JSON.parse(body) as { message?: string | string[] };
    if (typeof parsed.message === 'string') {
      message = parsed.message;
    } else if (Array.isArray(parsed.message)) {
      message = parsed.message.join(', ');
    }
  } catch {
    // keep raw body
  }

  return message || fallback;
}

export async function submitKitchenSetup(
  input: KitchenSetupInput,
  getToken: () => Promise<string | null>,
): Promise<void> {
  const token = await getToken();
  const formData = new FormData();

  formData.append('cuisineType', input.cuisineType);
  formData.append('menuStructure', JSON.stringify(input.menuStructure));
  formData.append('activePromotions', JSON.stringify(input.activePromotions));

  if (input.logoFile) {
    formData.append('logo', input.logoFile);
  }
  if (input.bannerFile) {
    formData.append('banner', input.bannerFile);
  }

  const response = await fetch(
    `${API_BASE_URL}/api/kitchens/${encodeURIComponent(input.kitchenId)}/setup`,
    {
      method: 'PATCH',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    },
  );

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      parseErrorMessage(body, `Kitchen setup failed (${response.status})`),
    );
  }
}
