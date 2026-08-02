type GeocodeAddressComponent = {
  long_name: string;
  short_name: string;
  types: string[];
};

type GeocodeApiResult = {
  formatted_address: string;
  address_components: GeocodeAddressComponent[];
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
};

type GeocodeApiResponse = {
  status: string;
  results?: GeocodeApiResult[];
};

export type GeocodedAddress = {
  latitude: number;
  longitude: number;
  formattedAddress: string;
  city: string;
};

function extractCity(components: GeocodeAddressComponent[]): string {
  const findType = (type: string) =>
    components.find((component) => component.types.includes(type))?.long_name;

  return (
    findType('locality') ??
    findType('sublocality') ??
    findType('sublocality_level_1') ??
    findType('administrative_area_level_2') ??
    findType('administrative_area_level_1') ??
    ''
  );
}

export async function geocodeAddress(
  address: string,
  apiKey: string,
): Promise<GeocodedAddress | null> {
  const url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
  url.searchParams.set('address', address);
  url.searchParams.set('key', apiKey);

  const response = await fetch(url.toString());

  if (!response.ok) {
    return null;
  }

  const data = (await response.json()) as GeocodeApiResponse;

  if (data.status !== 'OK' || !data.results?.length) {
    return null;
  }

  const result = data.results[0];
  const { lat, lng } = result.geometry.location;

  return {
    latitude: lat,
    longitude: lng,
    formattedAddress: result.formatted_address,
    city: extractCity(result.address_components),
  };
}
