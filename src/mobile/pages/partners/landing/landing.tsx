import React, { useState } from "react";
import { Container } from "react-bootstrap";
import Hero from "./hero";
import PartnerBenefits from "./benefits";
import Footer from "./footer";
import Features from "./features";
import PartnerSignupModal from "../partnersignup";
import CallToAction from "./calltoaction";
import PartnerIcons from "./partnericons";
import { UserRole } from "../partners.types";
import DancePartnersVideo from "../../../../components/DancePartnersVideo";

type LandingPageProps = { roles?: UserRole[] };

const LandingPage = ({ roles = [] }: LandingPageProps) => {
  const [modalShow, setModalShow] = useState(false);

  const openSignup = () => {
    setModalShow(true);
  };

  const closeSignup = () => {
    setModalShow(false);
  };

  return (
    <Container
      fluid
      className="px-2"
      style={{ overflowY: "auto", overflowX: "hidden" }}
    >
      <Hero openSignup={openSignup} roles={roles} />
      <DancePartnersVideo />
      {roles.length > 0 && <PartnerIcons />}
      <Features />
      <PartnerBenefits />
      {roles.length === 0 && <CallToAction showSignup={openSignup} />}
      <Footer />
      <PartnerSignupModal
        show={modalShow}
        handleClose={closeSignup}
      />
    </Container>
  );
};

export default LandingPage;
