import { createContext, useEffect, useState } from "react";
import { useUser } from "../../auth/context/useuser";
import useTenant from "../../tenant/context/usetenant";
import { useToast } from "../../toasts/usetoast";
import { apiFetch } from "../../../functions/apifetch";
import {
  CreateLoyaltySystemRequest,
  LoyaltyActionResponse,
  LoyaltyContextType,
  LoyaltyCustomer,
  LoyaltyProviderProps,
  LoyaltyReward,
  LoyaltySystem,
  SystemLoyaltyCard,
  UpdateLoyaltySystemRequest,
  UserLoyaltyCard,
} from "../loyalty.types";

export const LoyaltyContext = createContext<LoyaltyContextType | undefined>(undefined);

export const LoyaltyProvider = ({ children }: LoyaltyProviderProps) => {
  const [systems, setSystems] = useState<LoyaltySystem[]>([]);
  const [system, setSystem] = useState<LoyaltySystem | undefined>();
  const [selectedSystemId, setSelectedSystemId] = useState<number | undefined>();
  const [cards, setCards] = useState<SystemLoyaltyCard[]>([]);
  const [rewards, setRewards] = useState<LoyaltyReward[]>([]);
  const { tenant } = useTenant();

  const [customerId, setCustomerId] = useState<string | undefined>();
  const [customer, setCustomer] = useState<LoyaltyCustomer | undefined>();
  const [customerStamps, setCustomerStamps] = useState<UserLoyaltyCard[] | undefined>();
  const [customerRewards, setCustomerRewards] = useState<LoyaltyReward[] | undefined>();

  const [loading, setLoading] = useState(false);
  const { user, token, getIdFromFullId } = useUser();
  const { addToast } = useToast();

  const api = process.env.REACT_APP_LOYALTY_API;

  const get = <T,>(path: string) => apiFetch<T>(api, path, { tenant, token });

  const fetchCustomer = () => {
    setLoading(true);
    const userId = getIdFromFullId(customerId);
    get<LoyaltyCustomer[]>(`api.php/user/${userId}`)
      .then((data) => setCustomer(data[0]))
      .catch((error) => console.error("Error fetching customer:", error))
      .finally(() => setLoading(false));
  };

  const fetchCustomerStamps = () => {
    setLoading(true);
    get<UserLoyaltyCard[]>(`api.php/user/${customerId}/cards`)
      .then((data) => setCustomerStamps(data.filter((card) => card.system_id === selectedSystemId)))
      .catch((error) => console.error("Error fetching customer stamps:", error))
      .finally(() => setLoading(false));
  };

  const fetchCustomerRewards = () => {
    setLoading(true);
    get<LoyaltyReward[]>(`api.php/user/${customerId}/rewards`)
      .then((data) =>
        setCustomerRewards(
          data.filter((reward) => reward.system_id === selectedSystemId && reward.date_redeemed === null),
        ),
      )
      .catch((error) => console.error("Error fetching customer rewards:", error))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!customerId) {
      setCustomerRewards(undefined);
      setCustomerStamps(undefined);
      setCustomer(undefined);
      return;
    }
    fetchCustomer();
    fetchCustomerStamps();
    fetchCustomerRewards();
  }, [customerId]);

  useEffect(() => {
    setSystem(systems.find((s) => s.id === selectedSystemId));
  }, [selectedSystemId]);

  const getUserSystems = (userId: number | undefined = user?.id) => {
    setLoading(true);
    return get<LoyaltySystem[]>(`api.php/user/${userId}/systems`)
      .then((data) => {
        setSystems(data);
        setSelectedSystemId(data[0]?.id);
        setSystem(data[0]);
      })
      .finally(() => setLoading(false));
  };

  const getSystemCards = (systemId: number) => {
    setLoading(true);
    return get<SystemLoyaltyCard[]>(`api.php/system/${systemId}/cards`).finally(() => setLoading(false));
  };

  const getSystemRewards = (systemId: number) => {
    setLoading(true);
    return get<LoyaltyReward[]>(`api.php/system/${systemId}/reward`).finally(() => setLoading(false));
  };

  const createSystem: LoyaltyContextType["createSystem"] = async (
    name,
    description,
    image,
    stampsRequired,
    rewardDescription,
  ) => {
    setLoading(true);
    try {
      const response = await apiFetch<unknown, CreateLoyaltySystemRequest>(api, "api.php/system", {
        method: "POST",
        tenant,
        token,
        body: {
          venue_id: user?.id as number,
          name,
          description,
          image,
          stamps_required: stampsRequired,
          reward_description: rewardDescription,
          start_date: new Date().toISOString(),
          end_date: null,
        },
      });
      getUserSystems();
      addToast("Loyalty", "System created", "success");
      return response;
    } catch (error) {
      console.error("Failed to create system:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateSystem: LoyaltyContextType["updateSystem"] = async (
    id,
    name,
    description,
    image,
    stampsRequired,
    rewardDescription,
  ) => {
    setLoading(true);
    try {
      const response = await apiFetch<unknown, UpdateLoyaltySystemRequest>(api, `api.php/system/${id}`, {
        method: "PUT",
        tenant,
        token,
        body: {
          name,
          description,
          image,
          stamps_required: stampsRequired,
          reward_description: rewardDescription,
        },
      });
      getUserSystems();
      addToast("Loyalty", "System updated", "success");
      return response;
    } catch (error) {
      console.error("Failed to update system:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getSystemData = () => {
    if (selectedSystemId) {
      getSystemCards(selectedSystemId).then(setCards);
      getSystemRewards(selectedSystemId).then(setRewards);
    }
  };

  const addUserStamp = async (systemId: number, userId: number) => {
    setLoading(true);
    try {
      await apiFetch<LoyaltyActionResponse>(api, `addstamp.php?id=${systemId}&user=${userId}`, {
        method: "POST",
        tenant,
        token,
      });
      getSystemData();
    } finally {
      setLoading(false);
    }
  };

  const redeemUserReward = async (systemId: number, userId: number) => {
    setLoading(true);
    try {
      await apiFetch<LoyaltyActionResponse>(api, `redeemreward.php?id=${systemId}&user=${userId}`, {
        method: "POST",
        tenant,
        token,
      });
      if (customerId) {
        fetchCustomerRewards();
      }
      getSystemData();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setSystem(systems[0]);
    setSelectedSystemId(systems[0]?.id);
  }, [systems]);

  useEffect(() => {
    if (user) {
      getUserSystems(user.id);
    }
  }, [user]);

  useEffect(() => {
    getSystemData();
  }, [selectedSystemId]);

  const selectSystem = (systemId: number) => {
    if (systems.some((s) => s.id === systemId)) {
      setSelectedSystemId(systemId);
    }
  };

  // Not memoised: the actions close over provider state (selected system, customer, token) and must stay fresh.
  const value: LoyaltyContextType = {
    system,
    systems,
    createSystem,
    updateSystem,
    selectedSystemId,
    selectSystem,
    cards,
    rewards,
    addUserStamp,
    redeemUserReward,
    customerId,
    customer,
    setCustomerId,
    customerStamps,
    customerRewards,
    loading,
  };

  return <LoyaltyContext.Provider value={value}>{children}</LoyaltyContext.Provider>;
};

export default LoyaltyProvider;
