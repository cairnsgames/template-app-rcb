import { ReactNode } from "react";

export type TrackedItemId = string | number;

/**
 * Body of `POST {REACT_APP_TRACKER_API}/itemseen.php` (libraries_php/tracker/itemseen.php), sent with an
 * `app_id` header. The response (`{ processed: number }`) is deliberately ignored: tracking is fire-and-forget.
 */
export type TrackEvent = {
  type: string;
  user_id: number | undefined;
  id: TrackedItemId[];
};

export type TrackerCacheStatus = {
  cacheStatus: Record<string, { itemCount: number; items: TrackedItemId[]; isProcessing: boolean }>;
  userId: number | undefined;
  currentlyProcessing: string[];
};

export type TrackerContextValue = {
  trackItem: (itemType: string | undefined, itemId: TrackedItemId | null | undefined) => void;
  flushAll: () => Promise<void>;
  getCacheStatus: () => TrackerCacheStatus;
  userId: number | undefined;
};

export type TrackerProviderProps = { children?: ReactNode };

export type TrackerProps = {
  itemtype: string;
  id?: TrackedItemId;
  itemid?: TrackedItemId;
  children?: ReactNode;
};
