import { ReactNode } from "react";

/**
 * Types for the membership PHP API (libraries_php/membership/api.php), base `REACT_APP_MEMBERSHIP_API`.
 * Column lists come from the `select` arrays of the `application` and `user` entities.
 */

/** `GET api.php/application` row. */
export type Application = {
  id: number | string;
  name: string;
  description: string;
  owner: number | string;
};

/** `GET api.php/user` row (users of the caller's application). */
export type MembershipUser = {
  id: number | string;
  email: string;
  firstname: string | null;
  lastname: string | null;
};

export type MembershipContextType = {
  applications: Application[];
  users: MembershipUser[];
  findApplication: (id: number | string) => Application | undefined;
};

export type MembershipProviderProps = {
  children?: ReactNode;
  onError?: (error: unknown) => void;
};

export type MembershipProps = {
  children?: ReactNode;
};

export type ApplicationFormProps = {
  id?: number | string;
  application: Application;
  onSuccess?: (success: boolean) => void;
};

/** `PUT api.php/application/{id}` body (the `update` column list). */
export type UpdateApplicationRequest = Pick<Application, "name" | "description">;
