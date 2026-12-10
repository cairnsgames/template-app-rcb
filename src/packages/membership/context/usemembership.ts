import { useContext } from "react";
import { MembershipContext } from "./membershipsprovider";

export const useMembership = () => {
  const context = useContext(MembershipContext);

  if (!context) {
    throw new Error("useMembership was used outside of its Provider");
  }

  return context;
};

export default useMembership;
