import { useState, createContext, useEffect, useMemo } from "react";
import { useUser } from "../auth/context/useuser";
import useTenant from "../tenant/context/usetenant";
import { apiFetch } from "../../functions/apifetch";
import { MySettingsResponse, Setting, SettingsContextValue } from "./settings.types";

export const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

type SettingsProviderProps = {
  children: React.ReactNode;
  user?: unknown;
  tenant?: unknown;
  token?: unknown;
};

export const SettingsProvider = ({ children }: SettingsProviderProps) => {
  const [settings, setSettings] = useState<Setting[]>([]);
  const { tenant } = useTenant();
  const { user } = useUser();

  if (!process.env.REACT_APP_SETTINGS_API) {
    throw new Error("SettingsProvider: REACT_APP_SETTINGS_API environment variable is required");
  }

  useEffect(() => {
    if (user?.id) {
      apiFetch<MySettingsResponse>(process.env.REACT_APP_SETTINGS_API, `mysettings/${user.id}`, { tenant })
        .then((res) => {
          setSettings(res);
        })
        .catch(() => {
          setSettings([]);
        });
    }
  }, [user]);

  const values = useMemo(() => ({ settings }), [settings]);

  return (
    <SettingsContext.Provider value={values}>
      {children}
    </SettingsContext.Provider>
  );
};

export default SettingsProvider;
