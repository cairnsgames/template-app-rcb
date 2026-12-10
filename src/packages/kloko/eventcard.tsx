import HighlightText from "../../components/highlighttext";
import { Button, Col, Row } from "react-bootstrap";
import FloatingCard from "../../components/react-bootstrap-mobile/floatingcard";
import { combineUrlAndPath } from "../../functions/combineurlandpath";
import { formatEventDate, formatPrice } from "./eventfunctions";
import { KlokoEvent } from "./kloko.types";

type EventCardProps = {
  item: KlokoEvent;
  onClick: (id: number) => void;
};

const EventCard = ({ item, onClick }: EventCardProps) => {
  const overlayText = item?.overlay_text === "Y";

  return (
    <Col xs={12} md={6} lg={4}>
      <FloatingCard
        className="m-3"
        image={combineUrlAndPath(process.env.REACT_APP_FILES, `${item.image}`)}
        onClick={() => onClick(item.id)}
      >
        {overlayText && (
          <>
            <FloatingCard.Header>
              <h1>{item.title}</h1>
            </FloatingCard.Header>
            <FloatingCard.Body>
              <HighlightText text={item.keywords} />
            </FloatingCard.Body>
            <FloatingCard.Footer>
              <Row className="event-card-meta" style={{ fontSize: "0.8rem" }}>
                <Col xs={8} className="text-start">
                  {formatEventDate(item.start_time, item.end_time)}
                </Col>
                <Col xs={4} className="text-end">
                  {formatPrice(item.currency, item.price)}
                </Col>
              </Row>

              {item.enable_bookings === "Y" && (
                <Button variant="primary" className="mt-3">
                  Book Now
                </Button>
              )}
            </FloatingCard.Footer>
          </>
        )}
      </FloatingCard>
    </Col>
  );
};

export default EventCard;
