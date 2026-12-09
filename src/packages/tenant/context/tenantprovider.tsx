import { createContext, useEffect, useMemo, useState } from "react";
import { apiFetch } from "../../../functions/apifetch";
import {
  Tenant,
  TenantContextValue,
  TenantParamsResponse,
  TenantProviderProps,
  TenantResponse,
} from "../tenant.types";

const TenantContext = createContext<TenantContextValue | null>(null);

const TenantProvider = (props: TenantProviderProps) => {
  const { children, onError } = props;

  if (!props.applicationId) {
    throw new Error("TenantProvider: application prop is required");
  }
  if (!process.env.REACT_APP_TENANT_API) {
    throw new Error("TenantProvider: REACT_APP_TENANT_API environment variable is required");
  }

  const [tenant] = useState(props.applicationId);
  const configValue = props.config;
  const [params, setParams] = useState(props.params || []);
  const [application, setApplication] = useState<Tenant | undefined>();

  useEffect(() => {
    if (!tenant) {
      return;
    }
    apiFetch<TenantResponse>(process.env.REACT_APP_TENANT_API, "tenant", { tenant })
      .then((data) => {
        setApplication(Array.isArray(data) ? data[0] : data);
      })
      .catch((err: unknown) => {
        if (onError) {
          onError("Tenant: Unable to fetch Tenant details", err);
        }
      });
    apiFetch<TenantParamsResponse>(process.env.REACT_APP_TENANT_API, "params", { tenant })
      .then((data) => {
        setParams(data);
      })
      .catch((err: unknown) => {
        if (onError) {
          onError("Tenant: Unable to fetch Tenant Params", err);
        }
      });
  }, [tenant]);

  const values = useMemo<TenantContextValue>(
    () => ({ tenant, application, config: configValue, params }),
    [tenant, application, configValue, params],
  );

  return <TenantContext.Provider value={values}>{children}</TenantContext.Provider>;
};

export { TenantContext, TenantProvider };
