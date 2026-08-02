export const FOOD_TYPES = [
  { name: 'Pizza', icon: '🍕' },
  { name: 'Burger', icon: '🍔' },
  { name: 'Sushi', icon: '🍣' },
  { name: 'Curry', icon: '🍛' },
  { name: 'Mexican', icon: '🌮' },
  { name: 'Bakery', icon: '🥐' },
  { name: 'Asian', icon: '🍜' },
  { name: 'Desserts', icon: '🍫' },
] as const;

export const KITCHEN_TYPES = [
  'Indian',
  'Pakistani',
  'Chinese',
  'Japanese',
  'Italian',
  'Mexican',
  'American',
  'Bakery',
] as const;

export type FoodTypeName = (typeof FOOD_TYPES)[number]['name'];
export type KitchenTypeName = (typeof KITCHEN_TYPES)[number];

export type Kitchen = {
  id: string;
  name: string;
  tags: string;
  foodTypes: FoodTypeName[];
  kitchenTypes: KitchenTypeName[];
  delivery: string;
  rating: string;
  imageColor: string;
  mainImageUrl?: string | null;
  kitchenImages?: string[];
  location: {
    latitude: number;
    longitude: number;
  };
  isOpen: boolean;
};

export const HAMILTON_CENTER = {
  latitude: 43.2557,
  longitude: -79.8711,
};

export function kitchenServesFoodType(kitchen: Kitchen, foodType: string) {
  if (foodType === 'All') return true;

  const needle = foodType.toLowerCase();

  if (kitchen.foodTypes.some((type) => type.toLowerCase() === needle)) return true;
  if (kitchen.tags.toLowerCase().includes(needle)) return true;

  return false;
}

export function kitchenMatchesKitchenType(kitchen: Kitchen, kitchenType: string) {
  if (kitchenType === 'All') return true;

  const needle = kitchenType.toLowerCase();

  if (kitchen.kitchenTypes.some((type) => type.toLowerCase() === needle)) return true;
  if (kitchen.tags.toLowerCase().includes(needle)) return true;

  return false;
}

export const AVAILABLE_KITCHENS: Kitchen[] = [
  {
    id: '1',
    name: 'ROZ & NAZ',
    tags: 'Artisan Chocolates • Desserts • Handcrafted',
    foodTypes: ['Bakery', 'Desserts'],
    kitchenTypes: ['Bakery'],
    delivery: '15-25 min',
    rating: '4.9 ★',
    imageColor: '#5C3D2E',
    location: { latitude: 43.2557, longitude: -79.8711 },
    isOpen: true,
  },
  {
    id: '2',
    name: 'Hamilton Burger Co.',
    tags: 'Smash Burgers • Fries • Milkshakes',
    foodTypes: ['Burger'],
    kitchenTypes: ['American'],
    delivery: '20-30 min',
    rating: '4.7 ★',
    imageColor: '#C45C26',
    location: { latitude: 43.26, longitude: -79.88 },
    isOpen: false,
  },
  {
    id: '3',
    name: 'Sakura Sushi Bar',
    tags: 'Sushi • Ramen • Japanese Bowls',
    foodTypes: ['Sushi', 'Asian'],
    kitchenTypes: ['Japanese'],
    delivery: '25-35 min',
    rating: '4.8 ★',
    imageColor: '#2E5C4F',
    location: { latitude: 43.25, longitude: -79.86 },
    isOpen: true,
  },
  {
    id: '4',
    name: 'Golden Dragon',
    tags: 'Dim Sum • Noodles • Wok-Fired Classics',
    foodTypes: ['Asian'],
    kitchenTypes: ['Chinese'],
    delivery: '18-28 min',
    rating: '4.6 ★',
    imageColor: '#8B1E1E',
    location: { latitude: 43.258, longitude: -79.865 },
    isOpen: true,
  },
  {
    id: '5',
    name: 'Spice Route Kitchen',
    tags: 'Curry • Biryani • Tandoori',
    foodTypes: ['Curry'],
    kitchenTypes: ['Indian'],
    delivery: '22-32 min',
    rating: '4.8 ★',
    imageColor: '#B8860B',
    location: { latitude: 43.252, longitude: -79.875 },
    isOpen: true,
  },
  {
    id: '6',
    name: 'El Fuego Taqueria',
    tags: 'Tacos • Burritos • Fresh Salsas',
    foodTypes: ['Mexican'],
    kitchenTypes: ['Mexican'],
    delivery: '16-26 min',
    rating: '4.7 ★',
    imageColor: '#D35400',
    location: { latitude: 43.257, longitude: -79.885 },
    isOpen: false,
  },
  {
    id: '7',
    name: 'Lahore Kitchen',
    tags: 'Karahi • Naan • BBQ Platters',
    foodTypes: ['Curry'],
    kitchenTypes: ['Pakistani'],
    delivery: '20-30 min',
    rating: '4.9 ★',
    imageColor: '#1F4D3A',
    location: { latitude: 43.253, longitude: -79.868 },
    isOpen: true,
  },
  {
    id: '8',
    name: 'Napoli Express',
    tags: 'Wood-Fired Pizza • Pasta • Gelato',
    foodTypes: ['Pizza'],
    kitchenTypes: ['Italian'],
    delivery: '19-29 min',
    rating: '4.5 ★',
    imageColor: '#2C5282',
    location: { latitude: 43.261, longitude: -79.872 },
    isOpen: true,
  },
];

export function getKitchensByIds(ids: string[]): Kitchen[] {
  const idSet = new Set(ids);
  return AVAILABLE_KITCHENS.filter((kitchen) => idSet.has(kitchen.id));
}
