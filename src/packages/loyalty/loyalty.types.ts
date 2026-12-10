import { ReactNode } from "react";

/**
 * Types for the loyalty PHP API (libraries_php/loyalty), base `REACT_APP_LOYALTY_API`.
 * Row shapes come from the `select` lists in loyaltyconfig.php; `addstamp.php` and `redeemreward.php`
 * answer `{ success, message }`. Ids are numeric (`loyalty_*` auto-increment keys and `user.id`).
 */

/** `GET api.php/system`, `api.php/user/{id}/systems` row (`loyalty_system`). */
export type LoyaltySystem = {
  id: number;
  app_id: string;
  venue_id: number;
  name: string;
  description: string | null;
  image: string | null;
  stamps_required: number;
  reward_description: string;
  start_date: string;
  end_date: string | null;
};

/** `POST api.php/system` body (the `create` column list; `app_id` is added server side). */
export type CreateLoyaltySystemRequest = Pick<
  LoyaltySystem,
  "venue_id" | "name" | "description" | "image" | "stamps_required" | "reward_description" | "start_date" | "end_date"
>;

/** `PUT api.php/system/{id}` body (the `update` column list). */
export type UpdateLoyaltySystemRequest = Pick<
  LoyaltySystem,
  "name" | "description" | "image" | "stamps_required" | "reward_description"
>;

/** `GET api.php/user/{id}/cards` row: a card joined with its system. */
export type UserLoyaltyCard = {
  id: number;
  user_id: number;
  system_id: number;
  stamps_collected: number;
  name: string;
  description: string | null;
  reward_description: string;
  image: string | null;
  /** Present on `GET api.php/card` only, not on the joined user card select. */
  qr_code?: string | null;
};

/** `GET api.php/system/{id}/cards` row: a card joined with its holder. */
export type SystemLoyaltyCard = {
  id: number;
  user_id: number;
  stamps_collected: number;
  firstname: string | null;
  lastname: string | null;
  email: string;
};

/** `GET api.php/user/{id}/rewards`, `api.php/system/{id}/reward` row (`loyalty_reward`). */
export type LoyaltyReward = {
  id: number;
  app_id: string;
  user_id: number;
  system_id: number;
  reward_description: string;
  date_earned: string;
  date_redeemed: string | null;
};

/** `GET api.php/card/{id}/stamps` row (`loyalty_stamp`). */
export type LoyaltyStamp = {
  id: number;
  app_id: string;
  card_id: number;
  date_created: string;
  lat: string | null;
  lng: string | null;
  stamped_by: number;
};

/** `GET api.php/user/{id}` row: the customer scanned by a venue. */
export type LoyaltyCustomer = {
  id: number;
  app_id: string;
  firstname: string | null;
  lastname: string | null;
};

/** `addstamp.php` / `redeemreward.php` response. */
export type LoyaltyActionResponse = {
  success: boolean;
  message: string;
};

export type LoyaltyContextType = {
  system: LoyaltySystem | undefined;
  systems: LoyaltySystem[];
  selectedSystemId: number | undefined;
  selectSystem: (systemId: number) => void;
  createSystem: (
    name: string,
    description: string,
    image: string,
    stampsRequired: number,
    rewardDescription: string,
  ) => Promise<unknown>;
  updateSystem: (
    id: number,
    name: string,
    description: string,
    image: string,
    stampsRequired: number,
    rewardDescription: string,
  ) => Promise<unknown>;
  cards: SystemLoyaltyCard[];
  rewards: LoyaltyReward[];
  addUserStamp: (systemId: number, userId: number) => Promise<void>;
  redeemUserReward: (systemId: number, userId: number) => Promise<void>;
  /** The scanned customer QR value (a checksummed full id); `undefined` when no customer is selected. */
  customerId: string | undefined;
  setCustomerId: (customerId?: string) => void;
  customer: LoyaltyCustomer | undefined;
  customerStamps: UserLoyaltyCard[] | undefined;
  customerRewards: LoyaltyReward[] | undefined;
  loading: boolean;
};

export type LoyaltyProviderProps = {
  children?: ReactNode;
};

export type UserLoyaltyContextType = {
  cards: UserLoyaltyCard[];
  count: number;
  rewards: LoyaltyReward[];
  stamps: LoyaltyStamp[];
  selectedCard: number | null;
  setSelectedCard: (cardId: number | null) => void;
};

export type LoyaltyRewardsProps = {
  data: LoyaltyReward[];
};

export type StampsBarChartProps = {
  data: SystemLoyaltyCard[];
};

export type StampsTableProps = {
  stamps: LoyaltyStamp[];
};

export type UserRewardModalProps = {
  show: boolean;
  customer: LoyaltyCustomer | undefined;
  customerStamps: UserLoyaltyCard[] | undefined;
  customerRewards: LoyaltyReward[] | undefined;
  onClose: () => void;
  onAddStamp: () => void;
  onRedeemReward: () => void;
};

export type LoyaltyCardContentProps = {
  item: UserLoyaltyCard;
  index: number;
  of: number;
  /** Count of unredeemed rewards earned for this card's system. */
  reward: number;
};

export type LoyaltyCardManagerProps = {
  items: UserLoyaltyCard[] | undefined;
  rewards: LoyaltyReward[];
};

export type LoyaltySystemFormData = {
  name: string;
  description: string;
  image: string;
  stamps_required: string;
  reward_description: string;
};
