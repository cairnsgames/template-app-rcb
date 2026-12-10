import { createContext, useContext, useEffect, useState } from "react";
import { useUser } from "../../auth/context/useuser";
import { useTenant } from "../../tenant/context/usetenant";
import { apiFetch } from "../../../functions/apifetch";
import { LoyaltyProviderProps, LoyaltyReward, LoyaltyStamp, UserLoyaltyCard, UserLoyaltyContextType } from "../loyalty.types";

const UserLoyaltyContext = createContext<UserLoyaltyContextType | undefined>(undefined);

export const useUserLoyalty = () => {
  const context = useContext(UserLoyaltyContext);
  if (!context) {
    throw new Error("useUserLoyalty was used outside of its Provider");
  }
  return context;
};

export const UserLoyaltyProvider = ({ children }: LoyaltyProviderProps) => {
  const { user, token } = useUser();
  const { tenant } = useTenant();
  const [cards, setCards] = useState<UserLoyaltyCard[]>([]);
  const [rewards, setRewards] = useState<LoyaltyReward[]>([]);
  const [selectedCard, setSelectedCard] = useState<number | null>(null);
  const [stamps, setStamps] = useState<LoyaltyStamp[]>([]);

  const count = cards?.length ?? 0;
  const api = process.env.REACT_APP_LOYALTY_API;

  useEffect(() => {
    if (user) {
      apiFetch<UserLoyaltyCard[]>(api, `api.php/user/${user.id}/cards`, { tenant, token })
        .then(setCards)
        .catch((error) => console.error("Error fetching cards:", error));

      apiFetch<LoyaltyReward[]>(api, `api.php/user/${user.id}/rewards`, { tenant, token })
        .then((data) => setRewards(data.filter((reward) => !reward.date_redeemed)))
        .catch((error) => console.error("Error fetching rewards:", error));
    }
  }, [user]);

  useEffect(() => {
    if (selectedCard) {
      apiFetch<LoyaltyStamp[]>(api, `api.php/card/${selectedCard}/stamps`, { tenant, token })
        .then(setStamps)
        .catch((error) => console.error("Error fetching related stamps:", error));
    }
  }, [selectedCard]);

  return (
    <UserLoyaltyContext.Provider value={{ cards, count, rewards, stamps, selectedCard, setSelectedCard }}>
      {children}
    </UserLoyaltyContext.Provider>
  );
};
