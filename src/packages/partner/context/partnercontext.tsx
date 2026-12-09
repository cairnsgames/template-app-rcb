import { createContext, useContext, useEffect, useState } from "react";
import useTenant from "../../tenant/context/usetenant";
import useUser from "../../auth/context/useuser";
import { apiFetch } from "../../../functions/apifetch";
import { NewsItem } from "../../news/news.types";
import {
  LocalPartnersRequest,
  LocalPartnersResponse,
  Partner,
  PartnerContextValue,
  PartnerEventItem,
  PartnerEventsResponse,
  PartnerLocation,
  PartnerNewsResponse,
  PartnerProviderProps,
} from "../partner.types";

const PartnerContext = createContext<PartnerContextValue | null>(null);

/** Endpoints answer with a bare array or `{ data: [...] }`. */
const toList = <T,>(json: T[] | { data?: T[] }): T[] => (Array.isArray(json) ? json : json.data || []);

export const PartnerProvider = ({ children }: PartnerProviderProps) => {
  const { tenant } = useTenant();
  const { token } = useUser();
  const [partners, setPartners] = useState<Partner[]>([]);
  const [location, setLocation] = useState<PartnerLocation>({});
  // partner-related collections for the active partner
  const [classes, setClasses] = useState<PartnerEventItem[]>([]);
  const [events, setEvents] = useState<PartnerEventItem[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [activePartnerId, setActivePartnerId] = useState<number | string | null>(null);
  const [activePartner, setActivePartner] = useState<Partner | null>(null);

  const fetchPartners = async (lat: number | string = -26.096, lng: number | string = 28.009, distance = 50000) => {
    if (!process.env.REACT_APP_PARTNER_API) return null;

    try {
      const json = await apiFetch<LocalPartnersResponse, LocalPartnersRequest>(
        process.env.REACT_APP_PARTNER_API,
        "api.php/localpartners",
        {
          method: "POST",
          body: { lat: Number(lat), lng: Number(lng), distance },
          tenant,
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const list = toList(json);
      setPartners(list);
      return list;
    } catch (err) {
      console.error("fetchPartners failed:", err);
      setPartners([]);
      return null;
    }
  };

  useEffect(() => {
    const lat = location?.lat ?? location?.latitude ?? -26.096;
    const lng = location?.lng ?? location?.lon ?? location?.longitude ?? 28.009;
    const distance = location?.distance ?? 50000;
    fetchPartners(lat, lng, distance);
  }, [location, tenant, token]);

  // Keep activePartner in sync with activePartnerId and partners list
  useEffect(() => {
    if (activePartnerId === undefined || activePartnerId === null) {
      setActivePartner(null);
      return;
    }

    const idStr = String(activePartnerId);
    const found = (partners || []).find((p) => {
      // match against user_id or id fields
      const pid = p?.user_id ?? p?.id;
      if (pid === undefined || pid === null) return false;
      return String(pid) === idStr;
    });

    setActivePartner(found || null);
  }, [activePartnerId, partners]);

  // When an active partner id is set, fetch that partner's events (and classes) and news
  useEffect(() => {
    const auth = { tenant, headers: { Authorization: `Bearer ${token}` } };

    const fetchPartnerEvents = async (partnerId: number | string) => {
      if (!process.env.REACT_APP_KLOKO_API) return;

      try {
        const json = await apiFetch<PartnerEventsResponse>(
          process.env.REACT_APP_KLOKO_API,
          `api.php/user/${partnerId}/events`,
          auth,
        );
        const list = toList(json);

        // split into events and classes based on event_type
        const eventsList: PartnerEventItem[] = [];
        const classesList: PartnerEventItem[] = [];
        list.forEach((item) => {
          const type = item && item.event_type ? String(item.event_type).toLowerCase() : "event";
          if (type === "class" || type === "classes") {
            classesList.push(item);
          } else {
            eventsList.push(item);
          }
        });

        setEvents(eventsList);
        setClasses(classesList);
      } catch (err) {
        console.error("fetchPartnerEvents failed:", err);
        setEvents([]);
        setClasses([]);
      }
    };

    const fetchPartnerNews = async (partnerId: number | string) => {
      if (!process.env.REACT_APP_NEWS_API) return;

      try {
        const json = await apiFetch<PartnerNewsResponse>(
          process.env.REACT_APP_NEWS_API,
          `api.php/user/${partnerId}/news`,
          auth,
        );
        setNews(toList(json));
      } catch (err) {
        console.error("fetchPartnerNews failed:", err);
        setNews([]);
      }
    };

    if (activePartnerId === undefined || activePartnerId === null) {
      setEvents([]);
      setClasses([]);
      return;
    }

    // fetch events/classes and partner-specific news in parallel
    fetchPartnerEvents(activePartnerId);
    fetchPartnerNews(activePartnerId);
  }, [activePartnerId, tenant, token]);

  const value: PartnerContextValue = {
    partners,
    fetchPartners,
    setPartners,
    location,
    setLocation,
    classes,
    setClasses,
    events,
    setEvents,
    news,
    setNews,
    activePartnerId,
    setActivePartnerId,
    activePartner,
  };

  return <PartnerContext.Provider value={value}>{children}</PartnerContext.Provider>;
};

export const usePartner = () => {
  const context = useContext(PartnerContext);

  if (!context) {
    throw new Error("usePartner was used outside of its Provider");
  }

  return context;
};

export default PartnerContext;
