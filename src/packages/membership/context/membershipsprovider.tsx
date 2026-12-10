import { createContext, useCallback, useMemo } from "react";
import useTenant from "../../tenant/context/usetenant";
import useData from "../../datahooks/usedata";
import { Application, MembershipContextType, MembershipProviderProps, MembershipUser } from "../membership.types";

const MembershipContext = createContext<MembershipContextType | undefined>(undefined);

const MembershipProvider = ({ children }: MembershipProviderProps) => {
  const { tenant } = useTenant();

  if (!process.env.REACT_APP_MEMBERSHIP_API) {
    throw new Error("MembershipProvider: REACT_APP_MEMBERSHIP_API environment variable is required");
  }

  const { data: applications } = useData<Application>(
    process.env.REACT_APP_MEMBERSHIP_API + "/api.php/application",
    ["name"],
    { headers: { "Content-Type": "application/json" } },
  );
  const { data: users } = useData<MembershipUser>(
    process.env.REACT_APP_MEMBERSHIP_API + "/api.php/user",
    ["email"],
    { headers: { "Content-Type": "application/json", APP_ID: tenant } },
  );

  const findApplication = useCallback(
    (id: number | string) => applications.find((application) => `${application.id}` === `${id}`),
    [applications],
  );

  const values = useMemo(() => ({ applications, users, findApplication }), [applications, users, findApplication]);

  return <MembershipContext.Provider value={values}>{children}</MembershipContext.Provider>;
};

export { MembershipContext, MembershipProvider };
