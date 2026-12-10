import type React from "react";
export type AssistantUser = { id?: number | string } | null | undefined;

export type AssistantProviderProps = {
  children?: React.ReactNode;
  user?: AssistantUser;
  token?: string | null;
  tenant?: string | null;
};

export type AssistantContextValue = {
  venue: number | null;
  setVenue: (venue: number | null) => void;
  roles: unknown[];
  permissions: unknown[];
  venues: unknown[];
};

/** Response of the assistant API for roles/permissions lookups. */
export type AssistantListResponse<K extends string> = {
  success?: boolean;
  message?: string;
} & { [P in K]?: unknown[] };
