export type GpsAddressParts = {
  road: string;
  suburb: string;
  city: string;
  county: string;
  state: string;
  postcode: string;
  country: string;
  countryCode: string;
};

/** Subset of `GET nominatim.openstreetmap.org/reverse?format=json` that we read (all address keys optional). */
export type NominatimAddress = {
  road?: string;
  suburb?: string;
  city?: string;
  town?: string;
  village?: string;
  hamlet?: string;
  county?: string;
  state?: string;
  postcode?: string;
  country?: string;
  country_code?: string;
};

export type NominatimReverseResponse = {
  display_name?: string;
  address: NominatimAddress;
};

export type LocationCache = Record<string, GpsAddressParts>;

export type GPSContextValue = {
  locationDetails: LocationCache;
  loading: boolean;
  getLocationDetails: (lat: number, lng: number) => Promise<GpsAddressParts | null>;
};

/** Item of Nominatim `GET /search?format=json` as returned (and passed on) by `external/LocationSearch`. */
export type NominatimSearchResult = {
  place_id: number;
  display_name: string;
  type: string;
  /** Nominatim `class` (e.g. "place", "highway"). */
  class?: string;
  /** Nominatim returns coordinates as strings. */
  lat: string;
  lon: string;
  address?: NominatimAddress;
};
