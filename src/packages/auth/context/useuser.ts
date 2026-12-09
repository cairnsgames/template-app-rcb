import { useContext } from "react";
import { AuthenticationContext } from "./authprovider";

export const useUser = () => {
  const context = useContext(AuthenticationContext);

  if (!context) {
    throw new Error("useUser was used outside of its Provider");
  }

  const {
    token,
    user,
    saveUser,
    properties,
    propertiesLoaded,
    saveProperties,
    oldIdToNewMapping,
    isPartner,
    defaultLocation,
  } = context;

  const hasAccess = (permission: string): boolean => {
    const access = user?.permissions?.find((p) => p.name === permission);
    return access?.permission === "YES";
  };

  const isLoggedIn = !!user;

  const getPropertyValue = (name: string) => {
    const prop = properties?.find((p) => p.name === name);
    return prop?.value;
  };

  const getIdWithChecksum = () => {
    if (!user?.id) {
      return null;
    }
    const idStr = user.id.toString();

    let sum = 0;
    for (let i = 0; i < idStr.length; i++) {
      sum += parseInt(idStr[i], 10);
    }

    let checksum = (sum % 90) + 10;

    let expandedId = `${checksum}${idStr.padStart(4, "0")}`;

    return expandedId;
  };
  const fullId = getIdWithChecksum();

  const getIdFromFullId = (fullId: string | null | undefined) => {
    if (!fullId || fullId.length < 6) {
      return fullId;
    }

    const checksum = parseInt(fullId.slice(0, 2), 10);
    const idStr = fullId.slice(2);

    let sum = 0;
    for (let i = 0; i < idStr.length; i++) {
      sum += parseInt(idStr[i], 10);
    }
    let recalculatedChecksum = (sum % 90) + 10;

    if (checksum === recalculatedChecksum) {
      return parseInt(idStr, 10).toString();
    } else {
      return undefined;
    }
  };

  return {
    token,
    user,
    saveUser,
    fullId,
    oldIdToNewMapping,
    getIdFromFullId,
    isLoggedIn,
    hasAccess,
    properties,
    propertiesLoaded,
    getPropertyValue,
    saveProperties,
    isPartner,
    defaultLocation,
  };
};

export default useUser;
