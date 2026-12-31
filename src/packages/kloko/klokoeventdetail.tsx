import { useEffect } from "react";
import FavoriteIcon from "./FavoriteIcon";
import { useEvents } from "./context/useevents";
import { Card, Spinner } from "react-bootstrap";
import { combineUrlAndPath } from "../../functions/combineurlandpath";
import { formatEventDate } from "./eventfunctions";
import BookingSection from "./klokobookingsection";
import Tracker from "../tracker/tracker";
import EventClassCard from "./klokoeventclasscard";
import { useSeo } from "../seo/useseo";
import { toDescription } from "../seo/applyseo";

type KlokoEventDetailProps = {
  /** Event id from the `events/{id}` route. */
  id?: string | number;
};

const KlokoEventDetail = ({ id }: KlokoEventDetailProps) => {
  const { activeEvent, setEventId, eventClasses } = useEvents();

  useEffect(() => {
    if (id) {
      setEventId(id);
    }
  }, []);

  // activeEvent can still hold the previously viewed event while this one loads
  const seoEvent = activeEvent && String(activeEvent.id) === String(id) ? activeEvent : null;
  useSeo(
    seoEvent && {
      title: `${seoEvent.title} | Juzt.Dance`,
      description: toDescription(
        `${formatEventDate(seoEvent.start_time, seoEvent.end_time)}. ${seoEvent.description ?? ""}`,
      ),
      image: seoEvent.image?.trim()
        ? combineUrlAndPath(process.env.REACT_APP_FILES, seoEvent.image)
        : undefined,
    },
  );

  if (!activeEvent) {
    return (
      <div>
        <Spinner />
      </div>
    );
  }

  return (
    <div
      className="packagesKlokoEventDetail"
      style={{ marginLeft: "auto", marginRight: "auto", maxWidth: "100%" }}
    >      
      <div className="mb-3">
        <h2 className="m-0">{activeEvent.title}</h2>
      </div>
      <Tracker itemtype="event.detail" id={activeEvent.id}>
        <Card className="news-item">
          <div style={{ position: "relative" }}>
            {activeEvent.image && activeEvent.image.trim() ? (
              <Card.Img
                variant="top"
                src={combineUrlAndPath(
                  process.env.REACT_APP_FILES,
                  activeEvent.image,
                )}
                style={{
                  height: "100%",
                  width: "100%",
                  maxHeight: "50vh",
                  objectFit: "contain",
                }}
                className=""
              />
            ) : null}
            <FavoriteIcon
              event_id={activeEvent.id}
              favorite={activeEvent.favorite}
              style={{ position: "absolute", top: 24, right: 32, zIndex: 2 }}
            />
          </div>
          <Card.Body>
            {activeEvent.description}
          </Card.Body>
          <Card.Footer>
            <small className="text-muted">
              {formatEventDate(activeEvent.start_time, activeEvent.end_time)}
            </small>
          </Card.Footer>

          {activeEvent.enable_bookings === "Y" && (
            <Card.Footer>
              <BookingSection event={activeEvent} />
            </Card.Footer>
          )}
        </Card>
        {eventClasses && eventClasses.length > 0 && (
          <div className="mt-3">
            <h4>Classes for this Event</h4>
            {eventClasses.map((cls) => (
              <EventClassCard key={cls.id} cls={cls} />
            ))}
          </div>
        )}
      </Tracker>
    </div>
  );
};

export default KlokoEventDetail;
