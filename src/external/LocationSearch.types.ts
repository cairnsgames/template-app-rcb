import { CSSProperties } from "react";
import { NominatimSearchResult } from "../packages/gps/gps.types";

export type LocationSearchProps = {
  /** A previously selected Nominatim result; its suburb/town/city prefills the search box. */
  value?: unknown;
  onSelected?: (result: NominatimSearchResult) => void;
  /** Fallback position (used for sorting by distance) when geolocation is unavailable. */
  lat?: number | string;
  lng?: number | string;
  className?: string;
  style?: CSSProperties;
  debounceDelay?: number;
};

export type UserCoordinates = {
  lat: number;
  lon: number;
};

export type LocationResultType = "city" | "town" | "suburb" | "village" | "hamlet";

export type LocationResult = {
  id: number;
  displayText: string;
  type: LocationResultType;
  raw: NominatimSearchResult;
};
