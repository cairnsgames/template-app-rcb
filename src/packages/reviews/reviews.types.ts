/*
 * Types for the reviews PHP API (libraries_php/reviews/*.php), base `REACT_APP_REVIEW_API`.
 * Column types are not visible in the PHP source; verify against a real response.
 */

/** Row of `getreviews.php` (`reviews` joined with `user`). */
export type Review = {
  id: number;
  stars: number;
  text: string | null;
  firstname: string | null;
  lastname: string | null;
};

/** `GET getreviews.php?type=&id=` (headers `APP_ID`, `token`). Failures: HTTP 400 with `{ error: string[] }`. */
export type GetReviewsResponse = {
  reviews: Review[];
  /** `avg(stars)`; null when there are no reviews. MySQL returns decimals as strings. */
  average: { rating: string | number | null };
  /** Only present when the token identifies a user (and that user has reviewed the item). */
  myreview?: Review;
  error?: string[];
};

/** `POST addreview.php`. `rating` 1–5; the review is inserted or updated for (item, user). */
export type AddReviewRequest = {
  type: string;
  itemid: number | string;
  userid: number;
  rating: number;
  review: string;
};

export type AddReviewResponse = { success?: boolean; error?: string[] };

export type ReviewItemProps = {
  /** Item type, e.g. "event". */
  type: string;
  /** Item id. */
  id: number | string;
};

export type StarsProps = {
  number?: number | string | null;
};
