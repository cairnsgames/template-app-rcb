import { ReactNode } from "react";

/** Values extracted from `{name}` path segments and the query string (always strings). */
export type RouteParams = Record<string, string>;

export type RouteProps = {
  /** Exact match against a template, e.g. `events/{id}`. */
  is?: string;
  /** Prefix match, used to hand off to a sub-feature's own routing. */
  startsWith?: string;
  /** Extra conditions; the route only matches when truthy. */
  if?: unknown;
  and?: unknown;
  /** Present (any value) = route requires the user to be logged in. */
  auth?: unknown;
  debug?: boolean;
  children?: ReactNode;
} & Record<string, unknown>;

export type RouterProps = {
  /** Defaults to `window.location.hash`. */
  path?: string;
  isLoggedIn?: boolean;
  children?: ReactNode;
} & Record<string, unknown>;

export type DefaultProps = { children?: ReactNode };
