import { ReactNode } from "react";
import { NewsItem } from "../news/news.types";

/*
 * Types for the partners PHP API (libraries_php/partners/partnerconfig.php), base `REACT_APP_PARTNER_API`,
 * plus the kloko `api.php/user/{id}/events` and news `api.php/user/{id}/news` calls the partner page makes.
 * Column types are not visible in the PHP source; verify against a real response.
 */

export type PartnerRole = { id: number; name: string };

export type PartnerOffering = { id: number; name: string };

/** `value` is JSON-decoded by the server when it parses as JSON, otherwise the raw string. */
export type PartnerProperty = { id: number; name: string; value: unknown };

/** Row of `POST api.php/localpartners` (one row per user, nearest location). Empty array without `lat`/`lng`. */
export type Partner = {
  user_id: number;
  username: string | null;
  firstname: string | null;
  lastname: string | null;
  email: string | null;
  avatar: string | null;
  location_id: number;
  location_name: string | null;
  lat: number;
  lng: number;
  /** Km from the requested point, rounded. */
  distance?: number;
  roles: PartnerRole[];
  offerings: PartnerOffering[];
  properties: PartnerProperty[];
  /** Not returned by the API today; the UI falls back to these when present. */
  id?: number;
  company?: string;
  description?: string;
  about?: string;
  bio?: string;
  phone?: string;
};

/** `POST api.php/localpartners`. `distance` is in km (default 50). */
export type LocalPartnersRequest = {
  lat: number;
  lng: number;
  distance: number;
};

export type LocalPartnersResponse = Partner[] | { data?: Partner[] };

/** Row of kloko `api.php/user/{id}/events` — only the fields the partner page reads. */
export type PartnerEventItem = {
  id: number;
  title?: string;
  name?: string;
  description?: string;
  body?: string;
  keywords?: string | string[] | null;
  event_type?: string | null;
  start_time?: string | null;
  start_date?: string | null;
  date?: string | null;
};

export type PartnerEventsResponse = PartnerEventItem[] | { data?: PartnerEventItem[] };

export type PartnerNewsResponse = NewsItem[] | { data?: NewsItem[] };

/** Location used to find nearby partners: the Nominatim result from `LocationSearch` (`lon`), or `lat`/`lng`. */
export type PartnerLocation = {
  lat?: number | string;
  lng?: number | string;
  lon?: number | string;
  latitude?: number | string;
  longitude?: number | string;
  distance?: number;
};

export type PartnerContextValue = {
  partners: Partner[];
  fetchPartners: (lat?: number | string, lng?: number | string, distance?: number) => Promise<Partner[] | null>;
  setPartners: (partners: Partner[]) => void;
  location: PartnerLocation;
  setLocation: (location: PartnerLocation) => void;
  classes: PartnerEventItem[];
  setClasses: (classes: PartnerEventItem[]) => void;
  events: PartnerEventItem[];
  setEvents: (events: PartnerEventItem[]) => void;
  news: NewsItem[];
  setNews: (news: NewsItem[]) => void;
  activePartnerId: number | string | null;
  setActivePartnerId: (id: number | string | null) => void;
  activePartner: Partner | null;
};

export type PartnerProviderProps = { children?: ReactNode };

export type PartnerSectionKey = "news" | "events" | "classes";

type PartnerSectionProps<T> = {
  items?: T[];
  open?: boolean;
  toggle?: (section: PartnerSectionKey) => void;
};

export type PartnerNewsProps = PartnerSectionProps<NewsItem> & {
  onClick?: ((id: number) => void) | null;
};

export type PartnerEventsProps = PartnerSectionProps<PartnerEventItem> & {
  onEventClick?: ((id: number) => void) | null;
};

export type PartnerClassesProps = PartnerEventsProps;

export type PartnerBioProps = { bio?: string | null };

/** `"ALL_PARTNERS"` selects every role; otherwise role ids. */
export type PartnerRoleSelection = number | "ALL_PARTNERS";

export type PartnerFilterModalProps = {
  show: boolean;
  onHide: () => void;
  selectedRoles: PartnerRoleSelection[];
  toggleRole: (role: PartnerRoleSelection) => void;
  clearFilters?: () => void;
};

/** `id` is injected by the router from `partner/{id}`. */
export type PartnerDetailProps = {
  id?: number | string;
  match?: { params?: { id?: string } };
};

export type PartnerRoutingProps = { props?: Record<string, unknown> };
