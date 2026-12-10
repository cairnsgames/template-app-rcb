/*
 * Types for the partner signup/profile pages: the partners PHP API (libraries_php/partners:
 * getroles.php, partners.php, api.php/partner/{id}/banking, api.php/banking) and the offerings PHP API
 * (libraries_php/offerings/offeringconfig.php). Column types are not visible in the PHP source; verify
 * against a real response.
 */

/** Row of `getroles.php`: the roles the current user holds. */
export type UserRole = { role_id: number; name: string };

/** Entry of the fixed list of roles a user can pick (`name` is a translation key). */
export type PartnerRoleOption = { id: number; name: string };

export type PartnerBankingDetails = {
  id: number | string;
  partner_id: number | string;
  bank_name: string;
  account_number: string;
  branch_code: string;
  payment_method: string;
  paypal_username: string;
};

/** `POST partners.php`. */
export type UpdatePartnerRolesRequest = { role: UserRole[]; payments: PartnerBankingDetails };

/** `GET api.php/partner/{id}/banking` returns the rows; the first one is used. */
export type PartnerBankingResponse = PartnerBankingDetails[] | PartnerBankingDetails;

export type PartnerProfileDraft = {
  firstname?: string;
  lastname?: string;
  /** A url, a data url (captured photo), or the `File` just chosen. */
  avatar?: string | File | null;
};

export type OfferingItem = { id: number; name: string; sequence?: number | null };

/** Row of `GET api.php/group`. */
export type OfferingGroup = {
  group_id: number;
  group_name: string;
  forrole: number | null;
  items: OfferingItem[];
};

/** Row of `GET api.php/user/{id}/offerings`. */
export type UserOffering = { id: number; user_id: number; offering_id: number; active: number };

export type ToggleOfferingRequest = { offering_id: number };

export type ToggleOfferingResponse =
  | { success: false; message: string }
  | { success: true; action: "deleted"; record: null }
  | { success: true; action: "inserted"; record: UserOffering | null };

export type OfferingsContextValue = {
  offerings: OfferingGroup[];
  loading: boolean;
  error: Error | null;
  offeringsForRole: (roleId: number) => OfferingGroup[];
  userOfferings: UserOffering[];
  userOfferingsLoading: boolean;
  userOfferingsError: Error | null;
  activeOffering: (offeringId: number) => boolean;
  toggleOffering: (offeringId: number) => Promise<ToggleOfferingResponse | undefined>;
};
