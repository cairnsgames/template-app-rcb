import { Children, ReactNode, isValidElement } from "react";
import { Card } from "react-bootstrap";
import { InfoCardProps, InfoCardSectionProps } from "./infocard.types";

const Header = ({ children }: InfoCardSectionProps) => <>{children}</>;
const Body = ({ children }: InfoCardSectionProps) => <>{children}</>;
const Message = ({ children }: InfoCardSectionProps) => <>{children}</>;
const Footer = ({ children }: InfoCardSectionProps) => <Card.Footer>{children}</Card.Footer>;

const InfoCard = ({ title, text, message, className, children }: InfoCardProps) => {
  const findChild = (type: unknown): ReactNode =>
    Children.toArray(children).find((child) => isValidElement(child) && child.type === type);

  const header = findChild(Header) || title;
  const bodyText = findChild(Body) || text;
  const messageContent = findChild(Message) || message;

  return (
    <Card className={`text-center shadow-lg border-0 m-auto mt-5 mx-3 ${className ?? ""}`} style={{ maxWidth: "500px" }}>
      <Card.Header as="h1" className="mb-3">
        {header}
      </Card.Header>
      <Card.Body>
        <Card.Text className="lead">{bodyText}</Card.Text>
        <Card.Text>{messageContent}</Card.Text>
      </Card.Body>
      {findChild(Footer)}
    </Card>
  );
};

InfoCard.Header = Header;
InfoCard.Body = Body;
InfoCard.Message = Message;
InfoCard.Footer = Footer;

export default InfoCard;
