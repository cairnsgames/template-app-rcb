import { useState } from "react";
import {
  DropdownButton,
  Dropdown,
  Row,
  Col,
  Form,
} from "react-bootstrap";
import useEvents from "./context/useevents";
import Tracker from "../tracker/tracker";
import LocationSearch from "../../external/LocationSearch";
import { useTranslation } from "react-i18next";
import EventItem from "./eventitem";
import TilesLayout from "../layout/Tiles";
import Tile from "../layout/Tile";

const KlokoEvents = () => {
  const { events, setLocation } = useEvents();
  const [sortOption, setSortOption] = useState<string>("title");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [showOldEvents, setShowOldEvents] = useState(false);
  const { t } = useTranslation();

  const handleSort = (option: string | null) => {
    if (!option) return;
    if (sortOption === option) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortOption(option);
      setSortOrder("asc");
    }
  };

  const sortedEvents = [...(events || [])].sort((a, b) => {
    const compareValue = sortOrder === "asc" ? 1 : -1;

    if (sortOption === "title") {
      return a.title.localeCompare(b.title) * compareValue;
    } else if (sortOption === "start_time") {
      return (new Date(a.start_time).getTime() - new Date(b.start_time).getTime()) * compareValue;
    }
    return 0;
  });

  // Filter events based on the showOldEvents state
  const filteredEvents = sortedEvents.filter((event) => {
    return (
      showOldEvents ||
      new Date(event.start_time) >= new Date() ||
      new Date(event.end_time) >= new Date()
    );
  });

  const showEvent = (eventId: number | string) => {
    window.location.href = `#events/${eventId}`;
  };

  return (
    <Tracker itemtype="page" id={"event"}>
      <div className="my-events packagesKlokoEvents">
        <div className="text-center">
          <h3>{t("events.upcomingEvents")}</h3>
        </div>
        <Row className="mb-3">
          <Col xs={12} md={12} className="my-2">
            <LocationSearch onSelected={setLocation} />
          </Col>
          <Col xs={6} lg={6}>
            <DropdownButton
              id="sort-dropdown"
              title={`Sort`}
              onSelect={handleSort}
            >
              <Dropdown.Item eventKey="title">Title</Dropdown.Item>
              <Dropdown.Item eventKey="start_time">Start Time</Dropdown.Item>
            </DropdownButton>
          </Col>
          <Col>
            <Form.Check
              type="checkbox"
              label="Show Old Events"
              checked={showOldEvents}
              onChange={() => setShowOldEvents(!showOldEvents)}
            />
          </Col>
        </Row>
        <TilesLayout>
          {filteredEvents.map((event) => (
            <Tile key={event.id}>
              <EventItem item={event} onClick={showEvent} />
            </Tile>
          ))}
        </TilesLayout>
      </div>
    </Tracker>
  );
};

export default KlokoEvents;
