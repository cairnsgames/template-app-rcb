import { ReactNode } from "react";
import { KlokoProviders } from "../packages/kloko/context/klokoproviders";
import { useUser } from "../packages/auth/context/useuser";
import { useTenant } from "../packages/tenant/context/usetenant";
import BreezoProvider from "../packages/breezo/context/breezoprovider";
import { FeatureFlagProvider } from "../packages/featureflags/featureflag";
import SettingsProvider from "../packages/settings/settingsprovider";
import { NewsProvider } from "../packages/news/context/newscontext";
import { TrackerProvider } from "../packages/tracker/trackercontext";
import { PartnerProvider } from "../packages/partner/context/partnercontext";
import { KlokoProviderProps } from "../packages/kloko/kloko.types";

const ProvidersWithSettingsAndFeatures = ({ children, user, tenant, token }: KlokoProviderProps) => {
  return (
    <KlokoProviders
      user={user}
      tenant={tenant}
      token={token}
    >
      <BreezoProvider user={user} tenant={tenant} token={token}>
        <NewsProvider>{children}</NewsProvider>
      </BreezoProvider>
    </KlokoProviders>
  );
};

const ProvidersWithUser = ({ children }: { children?: ReactNode }) => {
  const { user, token } = useUser();
  const { tenant } = useTenant();

  return (
    <FeatureFlagProvider user={user} tenant={tenant} token={token}>
      <SettingsProvider user={user} tenant={tenant} token={token}>
        <TrackerProvider>
          <ProvidersWithSettingsAndFeatures
            user={user}
            tenant={tenant}
            token={token}
          >
            <PartnerProvider>{children}</PartnerProvider>
          </ProvidersWithSettingsAndFeatures>
        </TrackerProvider>
      </SettingsProvider>
    </FeatureFlagProvider>
  );
};

export default ProvidersWithUser;
