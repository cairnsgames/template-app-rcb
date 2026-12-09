import { Property } from "../../profile/types/property.types";

export type Permission = {
  name: string;
  permission: string;
};

export type User = {
  id: number;
  email: string;
  username?: string;
  firstname?: string;
  lastname?: string;
  avatar?: string;
  /** Front-end convenience fields set by the auth provider (`firstname + " " + lastname`, `avatar`). */
  name?: string;
  picture?: string | null;
  /** Present while impersonating: the admin's own token, used by `logout` to switch back. */
  mastertoken?: string;
  token?: string;
  roleid?: number;
  role?: string;
  app_id?: string;
  permissions?: Permission[];
  properties?: Property[];
  debug?: unknown;
};
