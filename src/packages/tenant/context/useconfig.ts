import { useContext } from "react";
import { TenantContext } from "./tenantprovider";

export const useConfig = () => {
  const context = useContext(TenantContext);

  if (!context) {
    throw new Error("useConfig was used outside of its Provider");
  }
  const { config } = context;

  return { config, process: config };
};
