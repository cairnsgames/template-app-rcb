import { ChangeEvent, useState } from "react";
import { Button, Modal, Form, InputGroup } from "react-bootstrap";
import SelectLocationModal from "../gps/selectlocationmodal";
import { useTemplates } from "./context/usetemplates";
import { useMyEvents } from "./context/usemyevents";
import EventTemplateModal from "./eventtemplatemodal";
import { KlokoCalendarEvent, KlokoSavedCalendarEvent, KlokoTemplate } from "./kloko.types";

type EventDetailsModalProps = {
  /** The new (unsaved) calendar events; they all take the details entered here. */
  events: KlokoCalendarEvent[];
  onSave: (events: KlokoSavedCalendarEvent[]) => void;
  onClose: () => void;
};

/** The fields editable in the modal; a calendar event or a template can seed them. */
type EventDetailsForm = Pick<KlokoTemplate, "title" | "description" | "event_type" | "max_participants" | "price"> &
  Partial<Pick<KlokoTemplate, "keywords" | "duration" | "location" | "lat" | "lng">> & {
    address_line1?: string;
    town?: string;
    country?: string;
  };

const EventDetailsModal = ({ events, onSave, onClose }: EventDetailsModalProps) => {
  const [details, setDetails] = useState<EventDetailsForm>(events[0]);
  const [template, setTemplate] = useState(0);
  const [showAddTemplateModal, setShowAddTemplateModal] = useState(false);
  const { templates, addTemplate } = useTemplates();
  const { createEvent } = useMyEvents();

  const selectPosition = (position: { lat: number; lng: number }) => {
    setDetails({
      ...details,
      lat: position.lat.toFixed(3),
      lng: position.lng.toFixed(3),
    });
  };

  const save = () => {
    onSave(
      events.map((event) => {
        event.backgroundColor = "";
        event.extendedProps.state = "saved";
        const newEvent = {
          id: event.id,
          title: details.title,
          description: details.description,
          max_participants: Number(details.max_participants) || 0,
          event_template_id: template || undefined,
          duration: details.duration,
          start: event.start,
          end: event.end,
          start_time: event.start,
          end_time: event.end,
          keywords: details.keywords,
          event_type: details.event_type,
          price: details.price ?? 0,
          location: details.location,
          lat: details.lat,
          lng: details.lng,
        };
        // The client id only identifies the event on the calendar; the server assigns the real one.
        const { id, start, end, ...eventInput } = newEvent;
        createEvent(eventInput);
        return newEvent;
      }),
    );
  };

  const selectTemplate = (ev: ChangeEvent<HTMLSelectElement>) => {
    const selected = templates.find((item) => item.id === Number(ev.target.value));
    if (selected) {
      setDetails(selected);
    }
    setTemplate(Number(ev.target.value));
  };

  const handleAddTemplate = (newTemplate: KlokoTemplate) => {
    addTemplate(newTemplate);
    setShowAddTemplateModal(false);
  };

  const setAddress = (address: Record<string, unknown>) => {
    setDetails({
      ...details,
      address_line1: (address.street as string) || "",
      town: ((address.city || address.town || address.village) as string) || "",
      country: (address.country as string) || "",
    });
  };

  return (
    <>
      <Modal show={true} onHide={onClose}>
        <Modal.Header>
          <Modal.Title>Event Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-3 border-bottom bg-grey">
            <InputGroup>
              <Form.Select
                aria-label="Select a template"
                value={template}
                onChange={selectTemplate}
              >
                <option value={0}>Use a template</option>
                {templates?.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.title}
                  </option>
                ))}
              </Form.Select>
              <Button
                variant="primary"
                onClick={() => setShowAddTemplateModal(true)}
              >
                Add
              </Button>
            </InputGroup>
          </div>
          <Form>
            <InputGroup className="mb-3">
              <InputGroup.Text>Event Title</InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Enter event title"
                value={details.title}
                onChange={(ev) =>
                  setDetails({ ...details, title: ev.target.value })
                }
              />
            </InputGroup>
            <InputGroup className="mb-3">
              <InputGroup.Text>Description</InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Enter event title"
                value={details.description}
                onChange={(ev) =>
                  setDetails({ ...details, description: ev.target.value })
                }
              />
            </InputGroup>
            <InputGroup className="mb-3">
              <InputGroup.Text>Style</InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Enter event title"
                value={details.keywords ?? ""}
                onChange={(ev) =>
                  setDetails({ ...details, keywords: ev.target.value })
                }
              />
            </InputGroup>
            <InputGroup className="mb-3">
              <InputGroup.Text>Event Type</InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Enter event title"
                value={details.event_type}
                onChange={(ev) =>
                  setDetails({ ...details, event_type: ev.target.value })
                }
              />
            </InputGroup>
            <InputGroup className="mb-3">
              <InputGroup.Text>Max Participants</InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Event Description"
                value={details.max_participants}
                onChange={(ev) =>
                  setDetails({ ...details, max_participants: ev.target.value })
                }
              />
            </InputGroup>
            <InputGroup className="mb-3">
              <InputGroup.Text>Price (US$)</InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Price in US$"
                value={details.price ?? ""}
                onChange={(ev) =>
                  setDetails({ ...details, price: ev.target.value })
                }
              />
            </InputGroup>
            <InputGroup className="mb-3">
              <InputGroup.Text>Location</InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="lat"
                value={details.lat ?? ""}
                onChange={(ev) =>
                  setDetails({ ...details, lat: ev.target.value })
                }
              />
              <Form.Control
                type="text"
                placeholder="lng"
                value={details.lng ?? ""}
                onChange={(ev) =>
                  setDetails({ ...details, lng: ev.target.value })
                }
              />
              <SelectLocationModal
                onSelectLocation={selectPosition}
                onSelectAddress={setAddress}
              />
            </InputGroup>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => save()}>
            Save
          </Button>
          <Button variant="primary" onClick={() => onClose()}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      <EventTemplateModal
        show={showAddTemplateModal}
        onHide={() => setShowAddTemplateModal(false)}
        onAddTemplate={handleAddTemplate}
      />
    </>
  );
};

export default EventDetailsModal;
