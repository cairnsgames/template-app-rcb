import { ReactNode } from "react";

/*
 * Types for the tenant PHP API (libraries_php/tenant/api.php), base `REACT_APP_TENANT_API`.
 * Column lists come from the `select` arrays of the `tenant` and `params` entities; DB column types are
 * not visible in the PHP source, so verify nullability against a real response.
 */

/** `GET tenant` row (`application` table). The API may answer with a single object or a one-row array. */
export type Tenant = {
  id: number;
  uuid: string;
  name: string;
  description: string | null;
};

export type TenantResponse = Tenant | Tenant[];

/** `GET params` row (`application_property` table). */
export type TenantParam = {
  id: number;
  name: string;
  value: string;
};

export type TenantParamsResponse = TenantParam[];

export type TenantContextValue = {
  /** The application id (uuid) sent as the `APP_ID` header on API calls. */
  tenant: string;
  application: Tenant | undefined;
  config: unknown;
  params: TenantParam[];
};

export type TenantProviderProps = {
  children?: ReactNode;
  applicationId: string;
  config?: unknown;
  params?: TenantParam[];
  onError?: (message: string, error: unknown) => void;
};
