import { ReactNode, CSSProperties } from "react";
import { Container, Row, Col } from "react-bootstrap";

type PageSectionProps = {
  className?: string;
  style?: CSSProperties;
  position?: string;
  children?: ReactNode;
};

// used to wrape a page to be full screen
// middle = horiz and vertical center
// center = horiz center
const PageSection = ({ className = "", style = {}, position, children }: PageSectionProps) => {
  const classes = "pt-1";
  return (
    <Container
      fluid
      style={{
        padding: "1rem",
        ...style,
        minHeight: "85%",
        maxHeight: "calc(100vh - 80px)",
        overflowX: "hidden",
      }}
      className="page-section"
    >
      <Row
        style={{ minHeight: "85%", maxHeight: "100%" }}
        className={`${className} ${classes}`}
      >
        <Col>{children}</Col>
      </Row>
    </Container>
  );
};

export default PageSection;
