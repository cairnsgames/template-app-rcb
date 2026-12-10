import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { useUser } from "../../../packages/auth/context/useuser";
import { useTenant } from "../../../packages/tenant/context/usetenant";
import { apiFetch } from "../../../functions/apifetch";
import {
  OfferingGroup,
  OfferingsContextValue,
  ToggleOfferingRequest,
  ToggleOfferingResponse,
  UserOffering,
} from "./partners.types";

const OFFERINGS_API = "https://cairnsgames.co.za/php/offerings";

const OfferingsContext = createContext<OfferingsContextValue | undefined>(undefined);

const toError = (err: unknown): Error => (err instanceof Error ? err : new Error(String(err)));

export const OfferingsProvider = ({ children }: { children?: ReactNode }) => {
  const [offerings, setOfferings] = useState<OfferingGroup[]>([]);
  const [userOfferings, setUserOfferings] = useState<UserOffering[]>([]);
  const [loading, setLoading] = useState(true);
  const [userOfferingsLoading, setUserOfferingsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [userOfferingsError, setUserOfferingsError] = useState<Error | null>(null);
  const { user, token } = useUser();
  const { tenant } = useTenant();

  const authHeaders = { app_id: tenant, authorization: `Bearer ${token}` };

  // Fetch all offerings (group)
  useEffect(() => {
    apiFetch<OfferingGroup[]>(OFFERINGS_API, "api.php/group", { headers: authHeaders })
      .then((data) => {
        setOfferings(data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        setError(toError(err));
        setLoading(false);
      });
  }, []);

  // Fetch user offerings
  useEffect(() => {
    if (!user?.id || !token || !tenant) return;
    setUserOfferingsLoading(true);
    setUserOfferingsError(null);
    apiFetch<UserOffering[]>(OFFERINGS_API, `api.php/user/${user.id}/offerings`, { headers: authHeaders })
      .then((data) => {
        setUserOfferings(data);
        setUserOfferingsLoading(false);
      })
      .catch((err: unknown) => {
        setUserOfferingsError(toError(err));
        setUserOfferingsLoading(false);
      });
  }, [user?.id, token, tenant]);

  // Returns true if offering_id is active for user
  const activeOffering = (offering_id: number) => {
    if (offering_id === 72) {
      console.log("UserOfferings", userOfferings);
    }
    return userOfferings.some((o) => o.offering_id === offering_id && o.active === 1);
  };

  // Toggle offering for user
  const toggleOffering = async (offering_id: number) => {
    if (!user?.id || !token || !tenant) return undefined;
    try {
      const data = await apiFetch<ToggleOfferingResponse, ToggleOfferingRequest>(OFFERINGS_API, "api.php/toggle", {
        method: "POST",
        headers: authHeaders,
        body: { offering_id },
      });
      if (data.success) {
        if (data.action === "deleted") {
          setUserOfferings((prev) => prev.filter((o) => o.offering_id !== offering_id));
        } else if (data.action === "inserted" && data.record) {
          const record = data.record;
          setUserOfferings((prev) => [...prev, record]);
        }
      }
      return data;
    } catch (err) {
      setUserOfferingsError(toError(err));
      throw err;
    }
  };

  const offeringsForRole = (roleId: number) => {
    return offerings.filter((offering) => offering.forrole === roleId);
  };

  return (
    <OfferingsContext.Provider
      value={{
        offerings,
        loading,
        error,
        offeringsForRole,
        userOfferings,
        userOfferingsLoading,
        userOfferingsError,
        activeOffering,
        toggleOffering,
      }}
    >
      {children}
    </OfferingsContext.Provider>
  );
};

export const useOfferings = () => {
  const context = useContext(OfferingsContext);
  if (!context) {
    throw new Error("useOfferings was used outside of its Provider");
  }
  return context;
};
