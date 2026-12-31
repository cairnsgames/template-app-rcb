import React from "react";
import MobileMain from "./mobilemain";
import { useRouteSeo } from "../packages/seo/useseo";
import useFavicon from "../hooks/usefavicon";

const MobileApp = () => {
  useRouteSeo();
  useFavicon("/favicons/logo.png");

  return (
    // <AssistantProvider user={user} token={token} tenant={tenant} >
      <MobileMain />
    // </AssistantProvider>
  );
};

export default MobileApp;
