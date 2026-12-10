import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useUser } from "../../auth/context/useuser";
import { useTenant } from "../../tenant/context/usetenant";
import { apiFetch } from "../../../functions/apifetch";
import { KlokoMyCalendarContextType, KlokoMyCalendarEvent, KlokoMyCalendarItem } from "../kloko.types";

const EventContext = createContext<KlokoMyCalendarContextType | undefined>(undefined);

/** The API returns `YYYY-MM-DD HH:mm:SS`; convert it to an ISO-like string first. */
const parseDateTime = (s: string | null | undefined) => {
  if (!s) return null;
  const d = new Date(s.replace(" ", "T"));
  if (isNaN(d.getTime())) return new Date(s);
  return d;
};

const startOfDay = (date: Date) => {
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  return day;
};

const byStartTime = (a: KlokoMyCalendarEvent, b: KlokoMyCalendarEvent) => a.startTime.getTime() - b.startTime.getTime();

/** The logged-in user's favourited and ticketed events, with day-by-day navigation helpers. */
export const EventProvider = ({ children }: { children?: ReactNode }) => {
  const [events, setEvents] = useState<KlokoMyCalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState<Date | undefined>();

  const { tenant } = useTenant();
  const { token } = useUser();

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const data = await apiFetch<KlokoMyCalendarItem[]>(process.env.REACT_APP_KLOKO_API, "api.php/mycalendar", {
        tenant,
        token,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      if (!Array.isArray(data)) {
        setEvents([]);
        setCurrentDate(new Date());
        return;
      }

      // Map API items to the shape used by EventList
      const mapped: KlokoMyCalendarEvent[] = data.map((item, idx) => ({
        id: `${item.event_id}_${item.ticket_id ?? idx}`,
        name: item.title ?? `Event ${item.event_id}`,
        description: item.description ?? "",
        currency: item.currency,
        price: Number(item.price) || 0,
        image: item.image,
        keywords: item.keywords,
        type: item.enable_bookings === "Y" ? "booked" : item.event_type || "event",
        duration: Number(item.duration) || 0,
        location: item.location || "",
        lat: Number(item.lat) || 0,
        lng: Number(item.lng) || 0,
        startTime: parseDateTime(item.start_time) ?? new Date(0),
        endTime: parseDateTime(item.end_time),
        raw: item,
      }));

      setEvents(mapped);
      // Open on the first future event's day, else today.
      const now = new Date();
      const firstFuture = mapped.filter((e) => e.startTime >= now).sort(byStartTime)[0];
      setCurrentDate(firstFuture ? startOfDay(firstFuture.startTime) : new Date());
    } catch (err) {
      // on error show an empty calendar
      console.error("Error fetching my calendar:", err);
      setCurrentDate(new Date());
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [tenant, token]);

  const getEventsForDate = (date: Date) => {
    const dayStart = startOfDay(date);
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    return events.filter((event) => event.startTime >= dayStart && event.startTime <= dayEnd).sort(byStartTime);
  };

  const getNextEventDate = (fromDate: Date) => {
    const nextDayStart = startOfDay(fromDate);
    nextDayStart.setDate(nextDayStart.getDate() + 1);

    const futureEvents = events.filter((event) => event.startTime >= nextDayStart).sort(byStartTime);
    return futureEvents.length > 0 ? startOfDay(futureEvents[0].startTime) : null;
  };

  const getPreviousEventDate = (fromDate: Date) => {
    const currentDayStart = startOfDay(fromDate);

    const pastEvents = events
      .filter((event) => startOfDay(event.startTime) < currentDayStart)
      .sort((a, b) => byStartTime(b, a));
    return pastEvents.length > 0 ? startOfDay(pastEvents[0].startTime) : null;
  };

  return (
    <EventContext.Provider
      value={{
        events,
        loading,
        currentDate,
        setCurrentDate,
        getEventsForDate,
        getNextEventDate,
        getPreviousEventDate,
      }}
    >
      {children}
    </EventContext.Provider>
  );
};

export const useEvents = () => {
  const context = useContext(EventContext);
  if (context === undefined) {
    throw new Error("useEvents must be used within an EventProvider");
  }
  return context;
};
