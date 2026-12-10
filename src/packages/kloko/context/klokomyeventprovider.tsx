import { createContext, useState, useEffect, useMemo } from "react";
import eventing from "../../eventing/eventing";
import { apiFetch } from "../../../functions/apifetch";
import {
  KlokoBooking,
  KlokoBookingInput,
  KlokoCalendar,
  KlokoEvent,
  KlokoEventClass,
  KlokoEventInput,
  KlokoEventsRequest,
  KlokoMyEventContextType,
  KlokoPosition,
  KlokoProviderProps,
  KlokoSearchCriteria,
  KlokoSearchEvent,
  KlokoTemplate,
  KlokoTicketOption,
  KlokoTicketType,
  KlokoUserTicket,
  ToggleFavoriteResponse,
} from "../kloko.types";

export const KlokoMyEventContext = createContext<KlokoMyEventContextType | undefined>(undefined);

/** Events within this many metres of the chosen location are listed. */
const EVENT_SEARCH_DISTANCE = 50000;

/** The calendar/event/booking/template/ticket state for the logged-in user and the events they can see. */
export const KlokoMyEventProvider = ({ children, user, tenant, token }: KlokoProviderProps) => {
  const [calendars, setCalendars] = useState<KlokoCalendar[]>([]);
  const [events, setEvents] = useState<KlokoEvent[]>([]);
  const [myEvents, setMyEvents] = useState<KlokoEvent[]>([]);
  const [bookings, setBookings] = useState<KlokoBooking[]>([]);
  const [userBookings, setUserBookings] = useState<KlokoBooking[]>([]);
  const [templates, setTemplates] = useState<KlokoTemplate[]>([]);
  const [activeCalendar, setActiveCalendar] = useState<number | null>(null);
  const [activeEvent, setActiveEvent] = useState<KlokoEvent | null>(null);
  const [eventId, setEventId] = useState<number | string | undefined>();
  const [loading, setLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<KlokoSearchEvent[]>([]);
  const [canFetch, setCanFetch] = useState(false);
  const [searchCriteria, setSearchCriteria] = useState<KlokoSearchCriteria>({});
  const [tickets, setTickets] = useState<KlokoUserTicket[]>([]);
  const [ticketTypes, setTicketTypes] = useState<KlokoTicketType[]>([]);
  const [ticketOptions, setTicketOptions] = useState<KlokoTicketOption[]>([]);
  const [location, setLocation] = useState<KlokoPosition | undefined>();
  const [classes, setClasses] = useState<KlokoEvent[]>([]);
  const [eventClasses, setEventClasses] = useState<KlokoEventClass[]>([]);

  const api = process.env.REACT_APP_KLOKO_API;
  if (!api) {
    throw new Error("KlokoProvider: REACT_APP_KLOKO_API environment variable is required");
  }

  const request = <TResponse, TBody = undefined>(path: string, method: "GET" | "POST" | "PUT" | "DELETE" = "GET", body?: TBody) =>
    apiFetch<TResponse, TBody>(api, path, { method, body, tenant, token });

  useEffect(() => {
    setCanFetch(!!user && !!tenant && token !== "");
  }, [user, tenant, token]);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      setTickets(await request<KlokoUserTicket[], { user: number }>("api.php/usertickets", "POST", { user: user?.id as number }));
    } catch (error) {
      console.error("Error fetching tickets:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (user?.id) {
      fetchTickets();
    }
  }, [user?.id]);

  /** The `events` endpoint takes the search position; `lon` is accepted as an alias of `lng`. */
  const eventsRequestBody = (): KlokoEventsRequest => {
    const body: KlokoEventsRequest = {};
    if (location) {
      if (location.lat) body.lat = location.lat;
      if (location.lng) body.lng = location.lng;
      else if (location.lon) body.lng = location.lon;
    }
    body.distance = EVENT_SEARCH_DISTANCE;
    return body;
  };

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setEvents(await request<KlokoEvent[], KlokoEventsRequest>("api.php/events", "POST", eventsRequestBody()));
    } catch (error) {
      console.error("Error fetching user events:", error);
    }
    setLoading(false);
  };

  const fetchClasses = async () => {
    // Classes come from the events endpoint with the `classes` flag.
    const body: KlokoEventsRequest = { ...eventsRequestBody(), classes: 1 };
    try {
      setLoading(true);
      const data = await request<KlokoEvent[] | null, KlokoEventsRequest>("api.php/events", "POST", body);
      setClasses(data ?? []);
    } catch (error) {
      console.error("Error fetching classes:", error);
    }
    setLoading(false);
  };

  const fetchUserBookings = async () => {
    setLoading(true);
    try {
      setUserBookings(await request<KlokoBooking[]>(`api.php/user/${user?.id}/bookings`));
    } catch (error) {
      console.error("Error fetching user bookings:", error);
    }
    setLoading(false);
  };

  const fetchCalendars = async () => {
    if (!user) {
      console.warn("NO USER");
      return;
    }
    setLoading(true);
    try {
      const data = await request<KlokoCalendar[]>(`api.php/user/${user.id}/calendars`);
      setCalendars(data);
      if (!activeCalendar && data.length > 0) setActiveCalendar(data[0].id);
    } catch (error) {
      console.error("Error fetching calendars:", error);
    }
    setLoading(false);
  };

  const fetchMyEvents = async (forUser: { id: number }) => {
    setLoading(true);
    try {
      const data = await request<KlokoEvent[] | null>(`api.php/user/${forUser.id}/events`);
      setMyEvents(data ?? []);
    } catch (error) {
      console.error("Error fetching events:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEventById = (id: number | string) => myEvents.find((event) => Number(event.id) === Number(id)) || null;

  const fetchActiveEvent = async () => {
    if (!eventId) return;
    setLoading(true);
    try {
      const data = await request<KlokoEvent[]>(`api.php/event/${eventId}`);
      setActiveEvent(data[0]);
    } catch (error) {
      console.error("Error fetching active event:", error);
    }
    setLoading(false);
  };

  const fetchTicketTypesByEventId = async (forEventId: number) => {
    setLoading(true);
    try {
      const data = await request<KlokoTicketType[]>(`api.php/event/${forEventId}/tickets`);
      setTicketTypes(data);
      return data;
    } catch (error) {
      console.error("Error fetching ticket types:", error);
      setTicketTypes([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchTicketOptionsByEventId = async (forEventId: number) => {
    setLoading(true);
    try {
      const data = await request<KlokoTicketOption[]>(`api.php/event/${forEventId}/options`);
      setTicketOptions(data);
      return data;
    } catch (error) {
      console.error("Error fetching ticket options:", error);
      setTicketOptions([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchEventClassesByEventId = async (forEventId: number) => {
    setLoading(true);
    try {
      const data = await request<KlokoEventClass[] | null>(`api.php/event/${forEventId}/classes`);
      if (Array.isArray(data)) {
        data.sort((a, b) => {
          const aTime = a?.start_time ? new Date(a.start_time).getTime() : Infinity;
          const bTime = b?.start_time ? new Date(b.start_time).getTime() : Infinity;
          return aTime - bTime;
        });
      }
      setEventClasses(data ?? []);
      return data ?? [];
    } catch (error) {
      console.error("Error fetching event classes:", error);
      setEventClasses([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchBookings = async (forEventId: number) => {
    setLoading(true);
    try {
      setBookings(await request<KlokoBooking[]>(`api.php/event/${forEventId}/bookings`));
    } catch (error) {
      console.error("Error fetching bookings:", error);
    }
    setLoading(false);
  };

  const fetchTemplates = async () => {
    if (!canFetch) {
      setTemplates([]);
      return;
    }
    setLoading(true);
    try {
      setTemplates(await request<KlokoTemplate[]>(`api.php/user/${user?.id}/templates`));
    } catch (error) {
      console.error("Error fetching templates:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (canFetch) {
      fetchCalendars();
      fetchTemplates();
      fetchUserBookings();
    }
  }, [canFetch]);

  useEffect(() => {
    if (user) {
      fetchMyEvents(user);
      fetchEvents();
      fetchClasses();
    }
  }, [user, location]);

  useEffect(() => {
    let ev = myEvents.find((event) => event.id === Number(eventId));
    if (ev) {
      setActiveEvent(ev);
      return;
    }
    ev = events.find((event) => event.id === Number(eventId));
    if (ev) {
      setActiveEvent(ev);
      return;
    }
    fetchActiveEvent();
  }, [eventId, myEvents, events]);

  useEffect(() => {
    if (activeEvent) {
      fetchBookings(activeEvent.id);
      fetchTicketTypesByEventId(activeEvent.id);
      fetchTicketOptionsByEventId(activeEvent.id);
      fetchEventClassesByEventId(activeEvent.id);
    }
  }, [activeEvent]);

  const createCalendar: KlokoMyEventContextType["createCalendar"] = async (calendar) => {
    setLoading(true);
    try {
      const newCalendar = await request<KlokoCalendar, Partial<KlokoCalendar>>("api.php/calendar", "POST", calendar);
      setCalendars((prev) => [...prev, newCalendar]);
      setLoading(false);
      return [newCalendar];
    } catch (error) {
      console.error("Error creating calendar:", error);
      setLoading(false);
      return [];
    }
  };

  const updateCalendar: KlokoMyEventContextType["updateCalendar"] = async (calendar) => {
    setLoading(true);
    try {
      const updatedCalendar = await request<KlokoCalendar, KlokoCalendar>(`api.php/calendar/${calendar.id}`, "PUT", calendar);
      setCalendars((prev) => prev.map((c) => (c.id === updatedCalendar.id ? updatedCalendar : c)));
      setLoading(false);
      return [updatedCalendar];
    } catch (error) {
      console.error("Error updating calendar:", error);
      setLoading(false);
      return [];
    }
  };

  const deleteCalendar = async (calendarId: number) => {
    setLoading(true);
    try {
      await request(`api.php/calendar/${calendarId}`, "DELETE");
      setCalendars((prev) => prev.filter((c) => c.id !== calendarId));
    } catch (error) {
      console.error("Error deleting calendar:", error);
    }
    setLoading(false);
  };

  /** Adds or removes the event from the user's favourites, then mirrors the result into local state. */
  const toggleFavorite = async (favoriteEventId: number) => {
    try {
      const result = await apiFetch<ToggleFavoriteResponse, { event_id: number }>(
        process.env.REACT_APP_FAVORTITE_API,
        "toggle.php",
        {
          method: "POST",
          body: { event_id: favoriteEventId },
          tenant,
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (result.success) {
        const favorite = result.action === "added" ? 1 : 0;
        setEvents((prevEvents) =>
          prevEvents.map((event) => (event.id === favoriteEventId ? { ...event, favorite } : event)),
        );
        if (activeEvent && activeEvent.id === favoriteEventId) {
          setActiveEvent((prevEvent) => (prevEvent ? { ...prevEvent, favorite } : prevEvent));
        }
      }
    } catch (error) {
      console.error("Error toggling favorite:", error);
    }
  };

  const createOrUpdateTicket = async (ticket: KlokoTicketType) => {
    setLoading(true);
    try {
      return await request<KlokoTicketType, KlokoTicketType>(
        ticket.id ? `api.php/tickettype/${ticket.id}` : "api.php/tickettype",
        ticket.id ? "PUT" : "POST",
        ticket,
      );
    } catch (error) {
      console.error("Error creating or updating ticket:", error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const createTickets = async (newTickets: KlokoTicketType[]) => {
    setLoading(true);
    try {
      const results = await Promise.all(newTickets.map((ticket) => createOrUpdateTicket(ticket)));
      return results.filter((result) => result !== null);
    } catch (error) {
      console.error("Error creating tickets:", error);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createOrUpdateTicketOption = async (option: KlokoTicketOption) => {
    setLoading(true);
    try {
      return await request<KlokoTicketOption, KlokoTicketOption>(
        option.id ? `api.php/ticketoption/${option.id}` : "api.php/ticketoption",
        option.id ? "PUT" : "POST",
        option,
      );
    } catch (error) {
      console.error("Error creating or updating ticket option:", error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const createTicketOptions = async (options: KlokoTicketOption[]) => {
    setLoading(true);
    try {
      const results = await Promise.all(options.map((option) => createOrUpdateTicketOption(option)));
      return results.filter((result) => result !== null);
    } catch (error) {
      console.error("Error creating ticket options:", error);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createEvent: KlokoMyEventContextType["createEvent"] = async (event, newTicketTypes = [], newTicketOptions = []) => {
    setLoading(true);
    try {
      const created = await request<KlokoEvent[], KlokoEventInput>("api.php/event", "POST", {
        ...event,
        calendar_id: activeCalendar,
      });
      const newEvent = created.map((ev) => ({ ...ev, start: ev.start_time, end: ev.end_time }));
      setMyEvents((prev) => [...prev, ...newEvent]);
      createTickets(newTicketTypes.map((t) => ({ ...t, event_id: newEvent[0].id })));
      createTicketOptions(newTicketOptions.map((o) => ({ ...o, event_id: newEvent[0].id })));
      setLoading(false);
      return [newEvent];
    } catch (error) {
      console.error("Error creating event:", error);
      setLoading(false);
      return [];
    }
  };

  const deleteTicketType = async (id: number) => {
    try {
      await request(`api.php/tickettype/${id}`, "DELETE");
    } catch (error) {
      console.error("Error deleting ticket type:", error);
    }
  };

  const deleteTicketOption = async (id: number) => {
    try {
      await request(`api.php/ticketoption/${id}`, "DELETE");
    } catch (error) {
      console.error("Error deleting ticket option:", error);
    }
  };

  const updateEvent: KlokoMyEventContextType["updateEvent"] = async (event, updatedTicketTypes = [], updatedTicketOptions = []) => {
    setLoading(true);
    try {
      let updatedEvent = await request<KlokoEvent | KlokoEvent[], KlokoEventInput>(`api.php/event/${event.id}`, "PUT", event);
      // normalize response if it's an array
      if (Array.isArray(updatedEvent)) updatedEvent = updatedEvent[0];

      if (!updatedEvent || !updatedEvent.id) {
        console.error("updateEvent: invalid response from server", updatedEvent);
        setLoading(false);
        return [];
      }
      const saved = updatedEvent;

      setMyEvents((prev) => {
        const idx = prev.findIndex((e) => Number(e.id) === Number(saved.id));
        if (idx === -1) {
          console.log(`updateEvent: event id ${saved.id} not found in myEvents`);
          return prev;
        }
        const newEvents = [...prev];
        // merge existing event with updated fields to avoid losing other properties
        const merged = { ...newEvents[idx], ...saved };
        // keep compatibility with other code that expects start/end
        if (merged.start_time) merged.start = merged.start_time;
        if (merged.end_time) merged.end = merged.end_time;
        newEvents[idx] = merged;
        return newEvents;
      });

      // update ticket types/options — inject event_id for newly added tickets
      updatedTicketTypes.forEach((t) => {
        createOrUpdateTicket(t.id ? t : { ...t, event_id: saved.id });
      });
      updatedTicketOptions.forEach((o) => {
        createOrUpdateTicketOption(o.id ? o : { ...o, event_id: saved.id });
      });

      setLoading(false);
      return [saved];
    } catch (error) {
      console.error("Error updating event:", error);
      setLoading(false);
      return [];
    }
  };

  const deleteEvent = async (deletedEventId: number | string) => {
    setLoading(true);
    try {
      await request(`api.php/event/${deletedEventId}`, "DELETE");
      setMyEvents((prev) => prev.filter((e) => Number(e.id) !== Number(deletedEventId)));
    } catch (error) {
      console.error("Error deleting event:", error);
    }
    setLoading(false);
  };

  const createBooking: KlokoMyEventContextType["createBooking"] = async (booking) => {
    setLoading(true);
    try {
      const newBooking = await request<KlokoBooking, KlokoBookingInput>("api.php/booking", "POST", booking);
      setBookings((prev) => [...prev, newBooking]);
      setLoading(false);
      eventing.publish("breezo", "reload", newBooking);
      return [newBooking];
    } catch (error) {
      console.error("Error creating booking:", error);
      setLoading(false);
      return [];
    }
  };

  const updateBooking: KlokoMyEventContextType["updateBooking"] = async (booking) => {
    setLoading(true);
    try {
      const updatedBooking = await request<KlokoBooking, typeof booking>(`api.php/booking/${booking.id}`, "PUT", booking);
      setBookings((prev) => prev.map((b) => (b.id === updatedBooking.id ? updatedBooking : b)));
      setLoading(false);
      return [updatedBooking];
    } catch (error) {
      console.error("Error updating booking:", error);
      setLoading(false);
      return [];
    }
  };

  const deleteBooking = async (bookingId: number) => {
    setLoading(true);
    try {
      await request(`api.php/booking/${bookingId}`, "DELETE");
      setBookings((prev) => prev.filter((b) => b.id !== bookingId));
    } catch (error) {
      console.error("Error deleting booking:", error);
    }
    setLoading(false);
  };

  const addTemplate: KlokoMyEventContextType["addTemplate"] = async (template) => {
    setLoading(true);
    try {
      const newTemplate = await request<KlokoTemplate, KlokoTemplate>("api.php/template", "POST", template);
      fetchTemplates();
      setLoading(false);
      return [newTemplate];
    } catch (error) {
      console.error("Error creating template:", error);
      setLoading(false);
      return [];
    }
  };

  const updateTemplate: KlokoMyEventContextType["updateTemplate"] = async (template) => {
    setLoading(true);
    try {
      const updatedTemplate = await request<KlokoTemplate & { id: number }, KlokoTemplate>(
        `api.php/template/${template.id}`,
        "PUT",
        template,
      );
      setTemplates((prev) => prev.map((t) => (t.id === updatedTemplate.id ? updatedTemplate : t)));
      setLoading(false);
      return [updatedTemplate];
    } catch (error) {
      console.error("Error updating template:", error);
      setLoading(false);
      return [];
    }
  };

  const deleteTemplate = async (templateId: number) => {
    setLoading(true);
    try {
      await request(`api.php/template/${templateId}`, "DELETE");
      setTemplates((prev) => prev.filter((t) => t.id !== templateId));
    } catch (error) {
      console.error("Error deleting template:", error);
    }
    setLoading(false);
  };

  const searchEventListing = async (
    lat: number | string,
    lng: number | string,
    type: string,
    from: string,
    to: string,
  ) => {
    setLoading(true);
    setSearchCriteria({ lat, lng, type, from, to });
    try {
      setSearchResults(
        await request<KlokoSearchEvent[]>(`api.php/find?lat=${lat}&lng=${lng}&type=${type}&from=${from}&to=${to}`),
      );
    } catch (error) {
      console.error("Error fetching search results (searchEventListing):", error);
    }
    setLoading(false);
  };

  const refetchSearch = () => {
    searchEventListing(
      searchCriteria.lat as number | string,
      searchCriteria.lng as number | string,
      searchCriteria.type as string,
      searchCriteria.from as string,
      searchCriteria.to as string,
    );
  };

  const randomEventListing = async (lat: number, lng: number, type: string, from: string, to: string) => {
    if (!canFetch) {
      setSearchResults([]);
      return;
    }
    setLoading(true);
    try {
      setSearchResults(
        await request<KlokoSearchEvent[]>(`api.php/random?lat=${lat}&lng=${lng}&type=${type}&from=${from}&to=${to}`),
      );
    } catch (error) {
      console.error("Error fetching search results (randomEventListing):", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    randomEventListing(-26.06, 27.9, "Salsa", "2024-07-21", "2024-07-21");
  }, [user, token]);

  const upcomingEvents = Array.isArray(myEvents) ? myEvents.filter((ev) => new Date(ev.end_time) > new Date()) : [];

  const values = useMemo<KlokoMyEventContextType>(
    () => ({
      calendars,
      events,
      myEvents,
      tickets,
      eventId,
      setEventId,
      bookings,
      userBookings,
      templates,
      activeCalendar,
      activeEvent,
      loading,
      searchResults,
      setActiveCalendar,
      setActiveEvent,
      createCalendar,
      updateCalendar,
      deleteCalendar,
      createEvent,
      updateEvent,
      deleteEvent,
      fetchMyEvents,
      fetchEventById,
      fetchTicketTypesByEventId,
      fetchTicketOptionsByEventId,
      deleteTicketType,
      deleteTicketOption,
      createBooking,
      updateBooking,
      deleteBooking,
      addTemplate,
      updateTemplate,
      deleteTemplate,
      searchEventListing,
      refetchSearch,
      upcomingEvents,
      ticketTypes,
      ticketOptions,
      toggleFavorite,
      classes,
      eventClasses,
      setEventClasses,
      fetchEventClassesByEventId,
      setClasses,
      location,
      setLocation,
    }),
    [
      calendars,
      events,
      myEvents,
      tickets,
      eventId,
      bookings,
      userBookings,
      templates,
      activeCalendar,
      activeEvent,
      loading,
      searchResults,
      ticketTypes,
      ticketOptions,
      classes,
      eventClasses,
      location,
      user,
      tenant,
      token,
      canFetch,
      searchCriteria,
    ],
  );

  return <KlokoMyEventContext.Provider value={values}>{children}</KlokoMyEventContext.Provider>;
};

export default KlokoMyEventProvider;
