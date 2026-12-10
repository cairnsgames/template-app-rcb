import { ChangeEvent, useState, useRef } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin, { DateClickArg } from "@fullcalendar/interaction"; // needed for dayClick
import { CustomButtonInput, EventContentArg, EventInput } from "@fullcalendar/core";
import { Row, Col, CloseButton, Form, InputGroup } from "react-bootstrap";

import "./kloko.scss";
import EventDetailsModal from "./eventdetailsmodal";
import useMyEvents from "./context/usemyevents";
import { KlokoCalendarEvent, KlokoEvent, KlokoSavedCalendarEvent } from "./kloko.types";

const addMinutes = (dateString: string, mins = 90) => {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    throw new Error("Invalid date string");
  }
  date.setTime(date.getTime() + mins * 60 * 1000);
  return date.toISOString();
};

const extractHourAndMinute = (date: Date | null) => {
  if (!date) return "";
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `${hours}:${minutes}`;
};

/** FullCalendar identifies events by string id. */
const toCalendarEvents = (saved: KlokoEvent[]): EventInput[] => saved.map((event) => ({ ...event, id: String(event.id) }));

const createId = () => Math.random().toString(36).substring(2, 9);

/** Schedule view: click the calendar to draft events, then save them with the details form. */
const Calendar = () => {
  const calendarRef = useRef<FullCalendar>(null);
  const [duration, setDuration] = useState(60);
  const [showDetails, setShowDetails] = useState(false);
  const [newEvents, setNewEvents] = useState<KlokoCalendarEvent[]>([]);
  const { myEvents, deleteEvent } = useMyEvents();
  const [events, setEvents] = useState<EventInput[]>([]);

  const handleDateClick = (arg: DateClickArg) => {
    const end = addMinutes(arg.dateStr, duration);
    setNewEvents([
      ...newEvents,
      {
        id: createId(),
        title: "New Event",
        description: "",
        start: arg.dateStr,
        end,
        location: "",
        keywords: "",
        event_type: "",
        lat: "",
        lng: "",
        price: "",
        max_participants: 0,
        backgroundColor: "purple",
        extendedProps: { state: "new" },
      },
    ]);
  };

  const saveEvents = (eventsToAdd: KlokoSavedCalendarEvent[]) => {
    setEvents([...toCalendarEvents(myEvents), ...eventsToAdd]);
    setNewEvents([]);
    setShowDetails(false);
  };

  const removeEvent = (id: string) => {
    deleteEvent(id);
    setNewEvents(newEvents.filter((event) => event.id !== id));
  };

  const renderEventContent = (eventInfo: EventContentArg) => (
    <div>
      <div style={{ fontSize: "0.7rem" }}>{extractHourAndMinute(eventInfo.event.start)}</div>
      <div>{eventInfo.event.title}</div>
      <CloseButton
        variant="white"
        style={{
          position: "absolute",
          top: "5px",
          right: "5px",
          height: "0.5rem",
        }}
        onClick={() => removeEvent(eventInfo.event.id)}
      />
    </div>
  );

  const buttons: Record<string, CustomButtonInput> = {};
  if (newEvents.length > 0) {
    buttons["Save"] = {
      text: "Save",
      click: () => {
        setShowDetails(true);
      },
    };
    buttons["Cancel"] = {
      text: "Cancel",
      click: () => {
        setEvents([...toCalendarEvents(myEvents), ...newEvents]);
        setNewEvents([]);
      },
    };
  }

  const eventsToDisplay = [...(events ?? []), ...(newEvents ?? [])];
  return (
    <>
      <Row className="m-2">
        <Col xs={12}>
          <h1 className="text-center">Schedule Classes</h1>
        </Col>
        <Col>
          <InputGroup>
            <InputGroup.Text style={{ fontSize: "10px" }}>Duration</InputGroup.Text>

            <Form.Select
              value={duration}
              onChange={(e: ChangeEvent<HTMLSelectElement>) => setDuration(Number(e.target.value))}
              style={{ fontSize: "10px" }}
            >
              <option value="30">30 Minutes</option>
              <option value="60">1 hour</option>
              <option value="90">1 hour 30 min</option>
              <option value="120">2 hour</option>
            </Form.Select>
          </InputGroup>
        </Col>
      </Row>
      <FullCalendar
        ref={calendarRef}
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="timeGridWeek"
        dateClick={handleDateClick}
        events={eventsToDisplay}
        weekends={true}
        eventContent={renderEventContent}
        customButtons={buttons}
        slotMinTime="08:00"
        slotMaxTime="22:00"
        allDaySlot={false}
        headerToolbar={{
          left: `prev,next,today`,
          center: `${newEvents.length > 0 ? "Save,Cancel" : ""}`,
          right: "timeGridWeek,timeGridDay,listWeek",
        }}
        expandRows={true}
        stickyHeaderDates={true}
        height={"auto"}
      />
      {showDetails && (
        <EventDetailsModal events={newEvents} onSave={saveEvents} onClose={() => setShowDetails(false)} />
      )}
    </>
  );
};

export default Calendar;
