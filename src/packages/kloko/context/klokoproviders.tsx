import KlokoMyEventProvider from "./klokomyeventprovider";
import KlokoLocationProvider from "./klokolocationprovider";
import { KlokoProviderProps } from "../kloko.types";

export const KlokoProviders = ({ children, user, tenant, token }: KlokoProviderProps) => (
  <KlokoLocationProvider user={user} tenant={tenant} token={token}>
    <KlokoMyEventProvider user={user} tenant={tenant} token={token}>
      {children}
    </KlokoMyEventProvider>
  </KlokoLocationProvider>
);

export default KlokoProviders;
