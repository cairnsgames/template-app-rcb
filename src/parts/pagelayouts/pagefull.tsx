import { Container, Row, Col } from "react-bootstrap";
import { PageLayoutProps } from "./pagelayouts.types";

// used to wrape a page to be full screen
// middle = horiz and vertical center
// center = horiz center
const PageFull = ({ className = "", style = {}, position, children }: PageLayoutProps) => {
  const classes = "pt-1";
  return (
    <Container
      fluid
      style={{
        padding: "1rem",
        ...style,
        minHeight: "85%",
        height: "calc(100vh - 80px)",
        overflowX: "hidden",
      }}
      className="page-full"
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

export default PageFull;
