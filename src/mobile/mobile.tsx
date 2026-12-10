import React from "react";
import MobileMain from "./mobilemain";
import useTitle from "../hooks/usetitle";
import useFavicon from "../hooks/usefavicon";

const MobileApp = () => {
  useTitle("Juzt.Dance");
  useFavicon("/favicons/logo.png");

  return (
    // <AssistantProvider user={user} token={token} tenant={tenant} >
      <MobileMain />
    // </AssistantProvider>
  );
};

export default MobileApp;
