import { Nav } from "react-bootstrap";
import {
  Balloon,
  Calendar,
  CurrencyDollar,
  Gear,
  Heart,
  InfoCircle,
  Map,
} from "react-bootstrap-icons";
import Bar from "../../../components/react-bootstrap-mobile/bar";
import useUser from "../../../packages/auth/context/useuser";
import "./partnerbar.scss";

const PartnerBar = () => {
  const { user, hasAccess } = useUser();

  if (!user) {
    return null;
  }
  return (
    <Bar
      onSelect={(key: string) => {
        window.location.hash = key;
      }}
      className="partner-bar px-2"
    >
      {hasAccess("Calendar") && (
        <Nav.Link eventKey="#calendar">
          <Calendar className="ms-1" />
        </Nav.Link>
      )}
      {hasAccess("Loyalty") && (
        <Nav.Link eventKey="#partner/loyalty">
          <Heart className="ms-1" />
        </Nav.Link>
      )}

      {hasAccess("Events") && (
        <Nav.Link eventKey="#events/myevents">
          <Balloon className="ms-1" />
        </Nav.Link>
      )}
      <Nav.Link eventKey="#news/mynews">
        <InfoCircle className="ms-1" />
      </Nav.Link>
      <Nav.Link eventKey="#locations">
        <Map className="ms-1" />
      </Nav.Link>
      <Nav.Link eventKey="#finances">
        <CurrencyDollar className="ms-1" />
      </Nav.Link>
      <Nav.Link eventKey="#partner/profile">
        <Gear className="ms-1" />
      </Nav.Link>
    </Bar>
  );
};

export default PartnerBar;
