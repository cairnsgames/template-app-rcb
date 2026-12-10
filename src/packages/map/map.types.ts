import { ReactNode } from "react";
import { LeafletMouseEvent } from "leaflet";

export type LatLngTuple = [number, number];

export type MapOffering = {
  item_id: number;
  item_name: string;
  group_id: number;
  group_name: string;
};

/**
 * Row of `GET {REACT_APP_KLOKO_API}/getmappins.php?lat_nw&lng_nw&lat_se&lng_se`
 * (libraries_php/kloko/getmappins.php): a UNION of events (`category: "event"`) and partner locations
 * (`category: "partner"`). The server JSON-decodes `offerings` and `subcategory`.
 * `color`, and `title` for partners with a `name`, are rewritten client-side by `MapProvider`.
 */
export type MapMarker = {
  /** Event id, or location id for partners. */
  pinid: number | string;
  title: string;
  offerings: MapOffering[];
  /** Partner display name; empty for events. */
  name: string;
  category: string;
  /** Event / user id. */
  id: number;
  image?: string | null;
  /** Event: `[event_type]`. Partner: role names. */
  subcategory: (string | null)[];
  keywords?: string | null;
  lat: number;
  lng: number;
  color?: string;
  reference?: string;
  start_time?: string | null;
  end_time?: string | null;
  /** Free text shown in the popup. */
  more?: string;
};

export type MapCategories = Record<string, boolean>;

export type MapFilters = {
  oldEvents: boolean;
  /** ISO dates (`YYYY-MM-DD`). */
  dateRange: { start: string; end: string };
  categories: MapCategories;
  keywords: string;
};

/** `[[lat, lng], [lat2, lng2]]`; entries are `null` until the map has reported its bounds. */
export type MapSearchArea = [[number | null, number | null], [number | null, number | null]];

export type MapContextValue = {
  center: LatLngTuple;
  setCenter: (center: LatLngTuple) => void;
  zoom: number;
  setZoom: (zoom: number) => void;
  centerMapOnCurrentLocation: () => void;
  setLocation: (lat: number, lng: number) => void;
  markers: MapMarker[];
  addMarker: (lat: number, lng: number, title: string) => void;
  centerMap: (lat: number, lng: number) => void;
  filters: MapFilters;
  setFilters: (filters: MapFilters) => void;
  clearFilters: () => void;
  searchMapArea: (lat: number, lng: number, lat2: number, lng2: number) => void;
};

export type MapProviderProps = { children?: ReactNode };

/** `defaultStart` accepts a tuple or an object with `lat`/`lng` (or `latitude`/`longitude`/`lon`). */
export type MapStart =
  | [number | string, number | string]
  | { lat?: number | string; lng?: number | string; lon?: number | string; latitude?: number | string; longitude?: number | string };

export type FormattedAddress = {
  street: string;
  lat: number;
  lng: number;
  city: string;
  country: string;
  fullAddress: string;
};

export type MapDisplayProps = {
  /** Show the address panel at the bottom. Defaults to true. */
  mustSelect?: boolean;
  onMapChange?: (south: number, west: number, north: number, east: number) => void;
  onMapClick?: (event: LeafletMouseEvent) => void;
  /** Called for every map click that is not on a map control. */
  onClick?: (event: LeafletMouseEvent) => void;
  onAddressSelected?: (address: FormattedAddress) => void;
  defaultStart?: MapStart | null;
  /** Defaults to true; ignored when `defaultStart` is given. */
  startAtMyLocation?: boolean;
  offsetTop?: string;
  /** Overrides the markers from `MapProvider`. */
  markers?: MapMarker[];
  /** Inside a modal: no filter dialog, and the location search has no close button. */
  isModal?: boolean;
};

export type MapSearchProps = {
  gotoLocation: (lat: number, lng: number) => void;
  onClose?: () => void;
};

export type MapFilterModalProps = {
  show: boolean;
  onHide: () => void;
};

export type MapEventsProps = {
  onMapChange?: MapDisplayProps["onMapChange"];
  onMapClick?: (event: LeafletMouseEvent) => void;
};
