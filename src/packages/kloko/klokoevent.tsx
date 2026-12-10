import { FormEvent, useState, useEffect } from "react";
import { Form, Button, Spinner } from "react-bootstrap";
import { useTranslation } from "react-i18next";

import useMyEvents from "./context/usemyevents";
import useFileLoader from "../content/usefileloader";
import { combineUrlAndPath } from "../../functions/combineurlandpath";
import { extractFileName } from "../../functions/extractfilename";
import { useToast } from "../toasts/usetoast";

// Import form components
import EventDetails from "./eventform/eventdetails";
import CoverImage from "./eventform/coverimage";
import DateAndDuration from "./eventform/dateandduration";
import PricingOptions from "./eventform/pricingoptions";
import LocationSection from "./eventform/locationsection";
import DisplaySettings from "./eventform/displaysettings";
import EventQRCode from "./eventform/EventQRCode";
import useUser from "../auth/context/useuser";
import {
  KlokoEvent,
  KlokoEventInput,
  KlokoLocationValue,
  KlokoTicketOption,
  KlokoTicketType,
  KlokoUserLocation,
} from "./kloko.types";
import { UploadResponse } from "../content/content.types";

type KlokoEventEditorProps = {
  /** Edits this event; creates a new one when absent. */
  id?: number | string;
  onClose: () => void;
};

/** Default start: one week and an hour from now, on the hour, as `YYYY-MM-DDTHH:mm`. */
const defaultStartTime = () => {
  const now = new Date();
  now.setMinutes(0, 0, 0);
  now.setHours(now.getHours() + (24 * 7 + 1));
  return now.toISOString().slice(0, 16);
};

const KlokoEventEditor = ({ id, onClose }: KlokoEventEditorProps) => {
  const { t } = useTranslation();
  const {
    createEvent,
    updateEvent,
    fetchEventById,
    fetchTicketTypesByEventId,
    fetchTicketOptionsByEventId,
    deleteTicketType,
    deleteTicketOption,
  } = useMyEvents();
  const { addToast } = useToast();

  const { defaultLocation } = useUser();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [currency, setCurrency] = useState("ZAR");
  const [price, setPrice] = useState<string | number>("");
  const [imageUrl, setImageUrl] = useState<string | null>("");
  const [keywords, setKeywords] = useState("");
  const [eventType, setEventType] = useState("event");
  const [duration, setDuration] = useState<string | number>("");
  const [location, setLocation] = useState<KlokoLocationValue | undefined>(defaultLocation || undefined);
  const [maxParticipants, setMaxParticipants] = useState<string | number>("");
  const [event, setEvent] = useState<KlokoEvent | undefined>();
  const [startTime, setStartTime] = useState(defaultStartTime);
  const [endTime, setEndTime] = useState("");
  const [enableBookings, setEnableBookings] = useState(true);
  const [showInNews, setShowInNews] = useState(false);
  const [overlayText, setOverlayText] = useState(false);
  const [durationType, setDurationType] = useState<string | null>("duration");
  const [hasTicketTypes, setHasTicketTypes] = useState<string | null | undefined>("different");
  const [tickets, setTickets] = useState<KlokoTicketType[]>([]);
  const [hasTicketOptions, setHasTicketOptions] = useState<"yes" | "no">("no");
  const [ticketOptions, setTicketOptions] = useState<KlokoTicketOption[]>([]);
  const [latlng, setLatlng] = useState<{ lat: number | string; lng: number | string }>({ lat: 0, lng: 0 });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleFileUploadSuccess = (response: UploadResponse) => {
    const fileName = response.filename;
    setImageUrl(combineUrlAndPath(process.env.REACT_APP_FILES, `${fileName}`));
    addToast("File upload", "success", "success");
    return fileName;
  };

  const handleFileUploadError = () => {
    console.error("File upload failed");
    addToast("File upload", "failed", "danger");
  };

  useEffect(() => {
    if (startTime && duration) {
      const endTimeDate = new Date(new Date(startTime).getTime() + Number(duration) * 60 * 1000);
      setEndTime(endTimeDate.toISOString().slice(0, 16)); // "YYYY-MM-DDTHH:mm"
    }
  }, [startTime, duration]);

  const {
    fileData,
    fileInputRef,
    loading: fileLoading,
    fileSelected,
    uploadFile,
    isFileSelected,
  } = useFileLoader<string>("EVENT", handleFileUploadSuccess, handleFileUploadError);

  useEffect(() => {
    if (!id) return;
    const eventToEdit = fetchEventById(id);
    if (!eventToEdit) return;

    setEvent(eventToEdit);
    setTitle(eventToEdit.title);
    setDescription(eventToEdit.description);
    setStartTime(eventToEdit.start_time);
    setEndTime(eventToEdit.end_time);
    setCurrency(eventToEdit.currency);
    setPrice(eventToEdit.price);
    setImageUrl(eventToEdit.image);
    setKeywords(eventToEdit.keywords ?? "");
    setEventType(eventToEdit.event_type);
    setDuration(eventToEdit.duration);
    setLocation({ name: eventToEdit.location, lat: eventToEdit.lat, lng: eventToEdit.lng });
    setMaxParticipants(eventToEdit.max_participants);
    setOverlayText(eventToEdit.overlay_text === "Y");
    setEnableBookings(eventToEdit.enable_bookings === "Y");
    setShowInNews(eventToEdit.show_as_news === "Y");
    setHasTicketOptions(eventToEdit.options === "yes" ? "yes" : "no");
    setHasTicketTypes(eventToEdit.tickettypes);
    setDurationType(eventToEdit.period_type ?? null);

    fetchTicketTypesByEventId(Number(id)).then((ticketTypes) => setTickets(ticketTypes ?? []));
    fetchTicketOptionsByEventId(Number(id)).then((options) => setTicketOptions(options ?? []));
  }, [id]);

  const selectLocation = (selected: KlokoUserLocation | undefined) => {
    if (selected) {
      setLatlng({ lat: selected.lat, lng: selected.lng });
    }
    setLocation(selected);
  };

  const handleSetTickets = (newTickets: KlokoTicketType[]) => {
    tickets.forEach((existing) => {
      if (existing.id && !newTickets.find((ticket) => ticket.id === existing.id)) {
        deleteTicketType(existing.id);
      }
    });
    setTickets(newTickets);
  };

  const handleSetTicketOptions = (newOptions: KlokoTicketOption[]) => {
    ticketOptions.forEach((existing) => {
      if (existing.id && !newOptions.find((option) => option.id === existing.id)) {
        deleteTicketOption(existing.id);
      }
    });
    setTicketOptions(newOptions);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    setIsSubmitted(true); // Disable submit button immediately

    const startTimePlus1Hour = new Date(new Date(startTime).getTime() + 60 * 60 * 1000).toISOString().slice(0, 16);

    const eventData: KlokoEventInput = {
      ...event,
      title,
      description,
      currency,
      price,
      keywords,
      event_type: eventType,
      duration,
      location: location?.name ?? "",
      lat: location?.lat != null ? location.lat : latlng.lat,
      lng: location?.lng != null ? location.lng : latlng.lng,
      max_participants: Number(maxParticipants) || 0,
      start_time: startTime,
      end_time: endTime < startTime ? startTimePlus1Hour : endTime,
      enable_bookings: enableBookings ? "Y" : "N",
      show_as_news: showInNews ? "Y" : "N",
      overlay_text: overlayText ? "Y" : "N",
      period_type: durationType,
      tickettypes: hasTicketTypes,
      ticketoptions: hasTicketOptions,
    };

    const files = fileInputRef.current?.files;
    if (isFileSelected && files) {
      const fileName = await uploadFile(files);
      eventData.image = extractFileName(combineUrlAndPath(process.env.REACT_APP_FILES, fileName));
    }

    if (id) {
      await updateEvent(eventData, tickets, ticketOptions); // Update event if ID is present
    } else {
      await createEvent(eventData, tickets, ticketOptions); // Create event if no ID
    }

    // Reset form fields after submission
    setTitle("");
    setDescription("");
    setCurrency("ZAR");
    setPrice("");
    setImageUrl("");
    setEventType("event");
    setDuration("");
    setLocation(undefined);
    setMaxParticipants("");
    setStartTime("");
    setEnableBookings(true);
    setShowInNews(false);
    setOverlayText(true);
    setDurationType("duration");
    setHasTicketTypes("fixed");
    setTickets([]);
    setHasTicketOptions("no");
    setTicketOptions([]);
    onClose();
  };

  return (
    <div className="packagesKlokoEvent">
      <Form onSubmit={handleSubmit}>
        <EventDetails
          title={title}
          setTitle={setTitle}
          description={description}
          setDescription={setDescription}
          keywords={keywords}
          setKeywords={setKeywords}
          maxParticipants={maxParticipants}
          setMaxParticipants={setMaxParticipants}
          onClose={onClose}
        />

        <CoverImage
          imageUrl={imageUrl}
          fileInputRef={fileInputRef}
          loading={fileLoading}
          fileSelected={fileSelected}
          fileData={fileData}
        />

        <DateAndDuration
          durationType={durationType}
          setDurationType={setDurationType}
          startTime={startTime}
          setStartTime={setStartTime}
          endTime={endTime}
          setEndTime={setEndTime}
          duration={duration}
          setDuration={setDuration}
        />

        <PricingOptions
          hasTicketTypes={hasTicketTypes}
          hasTicketOptions={hasTicketOptions}
          setHasTicketOptions={setHasTicketOptions}
          currency={currency}
          setCurrency={setCurrency}
          price={price}
          setPrice={setPrice}
          tickets={tickets}
          setTickets={handleSetTickets}
          ticketOptions={ticketOptions}
          setTicketOptions={handleSetTicketOptions}
        />

        <LocationSection location={location} setLocation={selectLocation} />

        <DisplaySettings
          enableBookings={enableBookings}
          setEnableBookings={setEnableBookings}
          showInNews={showInNews}
          setShowInNews={setShowInNews}
          overlayText={overlayText}
          setOverlayText={setOverlayText}
        />

        <EventQRCode event={event} allowDownload allowWhatsapp allowFacebook />

        <Button variant="primary" type="submit" disabled={fileLoading || isSubmitted}>
          {fileLoading ? (
            <Spinner animation="border" size="sm" />
          ) : id ? (
            t("events.updateEvent")
          ) : (
            t("events.createEvent")
          )}
        </Button>
      </Form>
    </div>
  );
};

export default KlokoEventEditor;
