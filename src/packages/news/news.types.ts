import { ReactNode } from "react";

/*
 * Types for the news PHP API (libraries_php/news/newsconfig.php), base `REACT_APP_NEWS_API`.
 * Column types are not visible in the PHP source; dates are `YYYY-MM-DD HH:MM:SS` strings.
 */

/**
 * Row of `api.php/news`, `api.php/user/{id}/news` and `POST api.php/localnews`.
 * `localnews` selects `n.*`, so it has no `author`/`phone`; it adds `distance` (km, 0 without coordinates).
 */
export type NewsItem = {
  id: number;
  app_id: string;
  title: string;
  body: string;
  image_url: string | null;
  /** "Y" shows the overlay on cards; the text itself is shown as a heading when non-empty. */
  overlay_text: string | null;
  date: string;
  expires: string;
  location: string | null;
  lat: number | null;
  lng: number | null;
  author?: string;
  user_id?: number;
  phone?: string | null;
  created_at?: string;
  updated_at?: string;
  deleted?: number | boolean | null;
  distance?: number;
};

/** `POST api.php/news` — `create` columns (`user_id` and `app_id` are added server side). */
export type CreateNewsItemRequest = {
  title: string;
  body: string;
  image_url: string;
  overlay_text: string;
  date: string;
  expires: string;
  location?: string;
  lat?: number;
  lng?: number;
};

/** `PUT api.php/news/{id}` — `update` columns. */
export type UpdateNewsItemRequest = CreateNewsItemRequest & { deleted?: number | boolean };

/** `POST api.php/localnews`. Without `lat`/`lng` every current item is returned. `distance` is in km (default 50). */
export type LocalNewsRequest = {
  lat?: number;
  lng?: number;
  distance?: number;
};

export type NewsListResponse = NewsItem[];

/** Location chosen in the news page: the Nominatim result from `LocationSearch` (`lon`), or a plain `lat`/`lng`. */
export type NewsLocation = {
  lat?: number | string;
  lng?: number | string;
  lon?: number | string;
  latitude?: number | string;
  longitude?: number | string;
  distance?: number;
};

export type NewsFilters = {
  /** Hide expired items in "my news". */
  newItemsOnly: boolean;
};

export type NewsContextValue = {
  newsItems: NewsItem[];
  myNewsItems: NewsItem[];
  loading: boolean;
  error: string | null;
  createNewsItem: (newsItem: CreateNewsItemRequest) => Promise<void>;
  updateNewsItem: (id: number | string, newsItem: UpdateNewsItemRequest) => Promise<void>;
  deleteNewsItem: (id: number | string) => Promise<void>;
  fetchMyNewsItems: () => Promise<void>;
  fetchLocalNews: (lat?: number | string | null, lng?: number | string | null, distance?: number) => Promise<void>;
  getNewsById: (id: number | string) => NewsItem | undefined;
  /** `myNewsItems` after applying `filters`. */
  news: NewsItem[];
  filters: NewsFilters;
  setFilters: (filters: NewsFilters) => void;
  setFilterField: <K extends keyof NewsFilters>(field: K, value: NewsFilters[K]) => void;
  clearFilters: () => void;
  location: NewsLocation | null;
  setLocation: (location: NewsLocation | null) => void;
};

export type NewsProviderProps = { children?: ReactNode };

export type NewsItemClickHandler = (id: number) => void;

export type NewsDisplayLayout = "card" | "thumb" | "default" | "custom";

export type NewsItemProps = {
  item: NewsItem;
  onClick?: NewsItemClickHandler;
};

export type NewsThumbProps = NewsItemProps & {
  onEdit?: () => void;
  onDelete?: (id: number) => void;
};

export type NewsCardProps = NewsItemProps & {
  onEdit?: () => void;
  onDelete?: (id: number) => void;
};

export type NewsItemsProps = {
  count?: number;
  layout?: NewsDisplayLayout;
  onClick?: NewsItemClickHandler;
};

export type NewsProps = {
  layout?: NewsDisplayLayout;
  /** Maximum number of items to show. */
  items?: number;
};

/** `id` is injected by the router from `news/{id}`. */
export type FullNewsItemProps = { id?: number | string };

export type MyNewsEditorProps = {
  id?: number | string | null;
  onClose?: () => void;
};
