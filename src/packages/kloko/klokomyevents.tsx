import { useState, lazy, Suspense } from "react";
import { Button, DropdownButton, Dropdown, Row, Col, Form } from "react-bootstrap";
import useMyEvents from "./context/usemyevents";
import Tracker from "../tracker/tracker";
import { useTranslation } from "react-i18next";
import EventItem from "./eventitem";
import TilesLayout from "../layout/Tiles";
import Tile from "../layout/Tile";

const KlokoEventEditor = lazy(() => import("./klokoevent"));

const KlokoMyEvents = () => {
  const { t } = useTranslation();
  const { myEvents } = useMyEvents();
  const [showEditor, setShowEditor] = useState(false);
  const [editItemId, setEditItemId] = useState<number | undefined>();
  const [sortOption, setSortOption] = useState<string>("title");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [showOldEvents, setShowOldEvents] = useState(false);

  const handleAdd = () => {
    setEditItemId(undefined);
    setShowEditor(true);
  };

  const handleEdit = (id: number) => {
    setEditItemId(id);
    setShowEditor(true);
  };

  const handleEditorClose = () => {
    setShowEditor(false);
  };

  const handleSort = (option: string | null) => {
    if (!option) return;
    if (sortOption === option) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortOption(option);
      setSortOrder("asc");
    }
  };

  const sortedEvents = [...myEvents].sort((a, b) => {
    const compareValue = sortOrder === "asc" ? 1 : -1;

    if (sortOption === "title") {
      return a.title.localeCompare(b.title) * compareValue;
    } else if (sortOption === "start_time") {
      return (new Date(a.start_time).getTime() - new Date(b.start_time).getTime()) * compareValue;
    }
    return 0;
  });

  const filteredEvents = sortedEvents.filter((event) => showOldEvents || new Date(event.end_time) >= new Date());

  return (
    <Tracker itemtype="partner.events" id={"events"}>
      <div className="my-events packagesKlokoMyEvents">
        {showEditor && (
          <Suspense fallback={<div>{t("events.loading")}</div>}>
            <KlokoEventEditor id={editItemId} onClose={handleEditorClose} />
          </Suspense>
        )}

        {!showEditor && (
          <>
            <Row className="mb-3">
              <Col xs={6} lg={3}>
                <Button variant="primary" onClick={handleAdd}>
                  {t("events.addEvent")}
                </Button>
              </Col>
              <Col xs={6} lg={3}>
                <DropdownButton id="sort-dropdown" title={t("events.sort")} onSelect={handleSort}>
                  <Dropdown.Item eventKey="title">{t("events.title")}</Dropdown.Item>
                  <Dropdown.Item eventKey="start_time">{t("events.startTime")}</Dropdown.Item>
                </DropdownButton>
              </Col>
              <Col>
                <Form.Check
                  type="checkbox"
                  label={t("events.showOldEvents")}
                  checked={showOldEvents}
                  onChange={() => setShowOldEvents(!showOldEvents)}
                />
              </Col>
            </Row>
            <Row>
              <TilesLayout>
                {filteredEvents.map((event) => (
                  <Tile key={event.id}>
                    <EventItem item={event} onClick={() => handleEdit(event.id)} />
                  </Tile>
                ))}
              </TilesLayout>
            </Row>
          </>
        )}
      </div>
    </Tracker>
  );
};

export default KlokoMyEvents;
