import { Dispatch, ReactNode, SetStateAction } from "react";
import { User } from "../auth/types/user.types";

/**
 * Types for the kloko PHP API (libraries_php/kloko), base `REACT_APP_KLOKO_API`.
 * Row shapes come from `klokoconfig.php` (entities and sub-keys) and the custom endpoints in `kloko.php`
 * (`events`, `usertickets`, `find`, `random`, `mycalendar`). DECIMAL columns may arrive as strings, so prices are
 * `number | string`; datetimes are `YYYY-MM-DD HH:mm:ss` strings. The `Y`/`N` flags are strings.
 */

type YesNo = "Y" | "N";
type Decimal = number | string;

/** An event as listed by `POST api.php/events`; `user/{id}/events` and `event/{id}` return a subset of these columns. */
export type KlokoEvent = {
  id: number;
  calendar_id?: number | null;
  user_id: number;
  event_template_id?: number | null;
  content_id?: number | null;
  app_id?: string;
  title: string;
  description: string;
  currency: string;
  price: Decimal;
  image: string | null;
  keywords: string | null;
  /** "event" or "class" (plus legacy free text from templates). */
  event_type: string;
  duration: number | string;
  location: string | null;
  lat: number | string | null;
  lng: number | string | null;
  max_participants: number;
  /** `duration`, `custom`, `fullDay` or `multiday`. */
  period_type?: string | null;
  /** `different`, `fixed` or `no`. */
  tickettypes?: string | null;
  /** `yes` when the event has ticket options. */
  options?: string | null;
  start_time: string;
  end_time: string;
  show_as_news: YesNo;
  overlay_text: YesNo;
  enable_bookings: YesNo;
  deleted?: YesNo | null;
  /** 1 when the logged-in user has favorited the event (`events` only; updated locally on toggle). */
  favorite?: 0 | 1;
  /** Km from the search position (`events` only). */
  distance?: number;
  /** Copies of `start_time` / `end_time` set client side for the calendar component. */
  start?: string;
  end?: string;
};

/** Body for creating/updating an event (the `create`/`update` columns of the `event` entity plus form-only fields). */
export type KlokoEventInput = Partial<Omit<KlokoEvent, "id" | "favorite" | "distance">> & {
  id?: number;
  /** Sent by the event editor; the server reads `options`. */
  ticketoptions?: string;
};

/** `GET api.php/user/{id}/calendars` row. */
export type KlokoCalendar = {
  id: number;
  user_id: number;
  app_id: string;
  title: string;
  description: string | null;
};

/** `GET api.php/event/{id}/bookings` row; `user/{id}/bookings` also joins the event's title, description, start_time and price. */
export type KlokoBooking = {
  id: number;
  event_id: number;
  user_id: number;
  participant_email: string | null;
  booking_time: string;
  status: string;
  title?: string;
  description?: string;
  start_time?: string;
  price?: Decimal;
};

export type KlokoBookingInput = Pick<KlokoBooking, "event_id" | "user_id"> &
  Partial<Pick<KlokoBooking, "participant_email" | "booking_time" | "status">>;

/** `GET api.php/event/{id}/tickets` row (`kloko_ticket_types`). */
export type KlokoTicketType = {
  id?: number;
  event_id?: number;
  name: string;
  description?: string | null;
  currency: string;
  price: Decimal;
};

/** `GET api.php/event/{id}/options` row (`kloko_ticket_options`); same shape as a ticket type. */
export type KlokoTicketOption = KlokoTicketType;

/** `POST api.php/usertickets` row. */
export type KlokoUserTicket = {
  app_id: string;
  event_id: number;
  ticket_id: number;
  ticket_type_id: number;
  ticket_option_id: number;
  event_title: string;
  event_description: string;
  description: string | null;
  quantity: number;
  currency: string;
  price: Decimal;
  keywords: string | null;
  duration: number;
  location: string | null;
  lat: number | string | null;
  lng: number | string | null;
  start_time: string;
  end_time: string;
};

/** `GET api.php/user/{id}/templates` row (`kloko_event_template`). */
export type KlokoTemplate = {
  id?: number;
  user_id?: number;
  title: string;
  description: string;
  image: string | null;
  content_id?: number | null;
  duration: number | string;
  location: string | null;
  lat: number | string | null;
  lng: number | string | null;
  max_participants: number | string;
  currency?: string;
  price: Decimal | null;
  keywords?: string | null;
  event_type: string;
};

/** `GET api.php/event/{id}/classes` row: the classes that make up an event. */
export type KlokoEventClass = {
  id: number;
  parent_id: number;
  user_id: number;
  title: string;
  description: string;
  image: string | null;
  keywords: string | null;
  location: string | null;
  lat: number | string | null;
  lng: number | string | null;
  max_participants: number;
  /** Tickets sold. */
  participants: number;
  start_time: string;
  end_time: string;
  currency: string;
  price: Decimal;
  show_as_news: YesNo;
  overlay_text: YesNo;
  enable_bookings: YesNo;
};

/** `GET api.php/find` / `random` row (an event with its organiser and the caller's booking state). */
export type KlokoSearchEvent = {
  id: number;
  title: string;
  description: string;
  keywords?: string | null;
  event_type?: string | null;
  duration: number;
  location: string | null;
  lat: number | string | null;
  lng: number | string | null;
  max_participants: number;
  price: Decimal;
  start_time: string;
  content_id: number | null;
  show_as_news: YesNo;
  enable_bookings: YesNo;
  distance: number;
  user_id: number;
  firstname: string | null;
  lastname: string | null;
  avatar: string | null;
  email: string;
  bookings: number;
  booked: number;
  paid: number;
};

/** The event fields the booking section reads; satisfied by both `KlokoEvent` and `KlokoSearchEvent`. */
export type KlokoBookableEvent = {
  id: number;
  title: string;
  price: Decimal;
  currency?: string;
  max_participants: number;
  enable_bookings: YesNo;
  /** The caller has paid for a booking (`find`/`random` only). */
  paid?: number;
  /** The caller has a booking awaiting payment (`find`/`random` only). */
  booked?: number;
  /** Bookings made so far (`find`/`random` only). */
  bookings?: number;
};

/** An event drawn on the schedule calendar but not saved yet (FullCalendar event input plus the event columns). */
export type KlokoCalendarEvent = {
  /** Client-generated until the event is saved. */
  id: string;
  title: string;
  description: string;
  start: string;
  end: string;
  location: string;
  keywords: string;
  event_type: string;
  lat: number | string;
  lng: number | string;
  price: Decimal;
  max_participants: number | string;
  backgroundColor: string;
  extendedProps: { state: "new" | "saved" };
};

/** A calendar event once saved: the create request fields, keeping the client id the calendar knows it by. */
export type KlokoSavedCalendarEvent = Omit<KlokoEventInput, "id"> & {
  id: string;
  start: string;
  end: string;
};

/** The location to preselect in a location picker; matched to a saved location by name, then by coordinates. */
export type KlokoLocationValue = {
  name?: string | null;
  lat?: number | string | null;
  lng?: number | string | null;
};

/** `GET api.php/location/{id}` row (`kloko_location`). */
export type KlokoLocation = {
  id: number;
  name: string;
  address_line1: string | null;
  address_line2: string | null;
  town: string | null;
  showonmap: 0 | 1;
  lat: number | string;
  lng: number | string;
};

/** `GET api.php/user/{id}/locations` row: a location joined with the user's link to it. */
export type KlokoUserLocation = KlokoLocation & {
  user_id: number;
  default: 0 | 1;
};

/** Form state for creating/editing a location (the `location` create/update columns plus the default flag). */
export type KlokoLocationInput = Partial<Omit<KlokoUserLocation, "default" | "showonmap">> & {
  name: string;
  address_line1?: string | null;
  address_line2?: string | null;
  town?: string | null;
  country?: string;
  lat: number | string;
  lng: number | string;
  showonmap?: 0 | 1;
  default?: 0 | 1 | boolean;
};

/** `favorite/toggle.php` response. */
export type ToggleFavoriteResponse = {
  success: boolean;
  action?: "added" | "deleted";
  error?: string;
};

export type KlokoSearchCriteria = {
  lat?: number | string;
  lng?: number | string;
  type?: string;
  from?: string;
  to?: string;
};

/** A position as chosen in the location pickers (`lon` is Nominatim's spelling of `lng`). */
export type KlokoPosition = {
  lat?: number | string;
  lng?: number | string;
  lon?: number | string;
};

/** `POST api.php/events` body. */
export type KlokoEventsRequest = {
  lat?: number | string;
  lng?: number | string;
  distance?: number;
  /** 1 returns classes instead of events. */
  classes?: 1;
};

export type KlokoProviderProps = {
  children?: ReactNode;
  user: User | undefined;
  tenant: string;
  token: string;
};

export type KlokoMyEventContextType = {
  calendars: KlokoCalendar[];
  events: KlokoEvent[];
  myEvents: KlokoEvent[];
  tickets: KlokoUserTicket[];
  eventId: number | string | undefined;
  setEventId: Dispatch<SetStateAction<number | string | undefined>>;
  bookings: KlokoBooking[];
  userBookings: KlokoBooking[];
  templates: KlokoTemplate[];
  activeCalendar: number | null;
  activeEvent: KlokoEvent | null;
  loading: boolean;
  searchResults: KlokoSearchEvent[];
  setActiveCalendar: Dispatch<SetStateAction<number | null>>;
  setActiveEvent: Dispatch<SetStateAction<KlokoEvent | null>>;
  createCalendar: (calendar: Partial<KlokoCalendar>) => Promise<KlokoCalendar[]>;
  updateCalendar: (calendar: KlokoCalendar) => Promise<KlokoCalendar[]>;
  deleteCalendar: (calendarId: number) => Promise<void>;
  createEvent: (
    event: KlokoEventInput,
    ticketTypes?: KlokoTicketType[],
    ticketOptions?: KlokoTicketOption[],
  ) => Promise<KlokoEvent[][]>;
  updateEvent: (
    event: KlokoEventInput,
    ticketTypes?: KlokoTicketType[],
    ticketOptions?: KlokoTicketOption[],
  ) => Promise<KlokoEvent[]>;
  deleteEvent: (eventId: number | string) => Promise<void>;
  fetchMyEvents: (user: Pick<User, "id">) => void;
  fetchEventById: (id: number | string) => KlokoEvent | null;
  fetchTicketTypesByEventId: (eventId: number) => Promise<KlokoTicketType[] | undefined>;
  fetchTicketOptionsByEventId: (eventId: number) => Promise<KlokoTicketOption[] | undefined>;
  deleteTicketType: (id: number) => Promise<void>;
  deleteTicketOption: (id: number) => Promise<void>;
  createBooking: (booking: KlokoBookingInput) => Promise<KlokoBooking[]>;
  updateBooking: (booking: Partial<KlokoBooking> & { id: number }) => Promise<KlokoBooking[]>;
  deleteBooking: (bookingId: number) => Promise<void>;
  addTemplate: (template: KlokoTemplate) => Promise<KlokoTemplate[]>;
  updateTemplate: (template: KlokoTemplate & { id: number }) => Promise<KlokoTemplate[]>;
  deleteTemplate: (templateId: number) => Promise<void>;
  searchEventListing: (
    lat: number | string,
    lng: number | string,
    type: string,
    from: string,
    to: string,
  ) => Promise<void>;
  refetchSearch: () => void;
  upcomingEvents: KlokoEvent[];
  ticketTypes: KlokoTicketType[];
  ticketOptions: KlokoTicketOption[];
  toggleFavorite: (eventId: number) => Promise<void>;
  classes: KlokoEvent[];
  eventClasses: KlokoEventClass[];
  setEventClasses: Dispatch<SetStateAction<KlokoEventClass[]>>;
  fetchEventClassesByEventId: (eventId: number) => Promise<KlokoEventClass[] | undefined>;
  setClasses: Dispatch<SetStateAction<KlokoEvent[]>>;
  location: KlokoPosition | undefined;
  setLocation: Dispatch<SetStateAction<KlokoPosition | undefined>>;
};

export type KlokoLocationContextType = {
  loading: boolean;
  userLocations: KlokoUserLocation[];
  locations: Record<number, KlokoLocation>;
  getLocationById: (id: number) => Promise<KlokoLocation | undefined>;
  createUserLocation: (location: KlokoLocationInput) => Promise<void>;
  updateUserLocation: (id: number, location: Partial<KlokoLocationInput>) => Promise<void>;
  deleteUserLocation: (id: number) => Promise<void>;
};

/** `GET api.php/mycalendar` row: the user's favourited events and ticketed events (ticket columns are `PH-…` placeholders for favourites). */
export type KlokoMyCalendarItem = {
  event_id: number;
  app_id: string;
  title: string;
  description: string;
  currency: string;
  price: Decimal;
  image: string | null;
  keywords: string | null;
  event_type: string;
  duration: number | string;
  location: string | null;
  lat: number | string | null;
  lng: number | string | null;
  start_time: string;
  end_time: string;
  enable_bookings: YesNo;
  favorite: 0 | 1;
  ticket_id: number | string | null;
  ticket_type_id: number | string | null;
  ticket_description: string | null;
  quantity: number | string | null;
};

/** A `KlokoMyCalendarItem` shaped for the day-by-day list. */
export type KlokoMyCalendarEvent = {
  id: string | number;
  name: string;
  description: string;
  currency: string;
  price: number;
  image: string | null;
  keywords: string | null;
  /** `booked` when the event takes bookings, else its event type. */
  type: string;
  /** Minutes. */
  duration: number;
  location: string;
  lat: number;
  lng: number;
  startTime: Date;
  endTime: Date | null;
  raw: KlokoMyCalendarItem;
};

export type KlokoMyCalendarContextType = {
  events: KlokoMyCalendarEvent[];
  loading: boolean;
  currentDate: Date | undefined;
  setCurrentDate: Dispatch<SetStateAction<Date | undefined>>;
  getEventsForDate: (date: Date) => KlokoMyCalendarEvent[];
  getNextEventDate: (fromDate: Date) => Date | null;
  getPreviousEventDate: (fromDate: Date) => Date | null;
};
