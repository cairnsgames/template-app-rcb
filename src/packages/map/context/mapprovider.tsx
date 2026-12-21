import { useCallback, useState, createContext, useEffect, useMemo } from "react";
import useGeoLocation from "../../../hooks/usegeolocation";
import { apiFetch } from "../../../functions/apifetch";
import {
  LatLngTuple,
  MapContextValue,
  MapFilters,
  MapMarker,
  MapProviderProps,
  MapSearchArea,
} from "../map.types";

export const MapContext = createContext<MapContextValue | undefined>(undefined);

const isoDate = (date: Date) => date.toISOString().split("T")[0];

const defaultFilters = (): MapFilters => ({
  oldEvents: false,
  dateRange: {
    start: isoDate(new Date()),
    end: isoDate(new Date(new Date().setDate(new Date().getDate() + 7))),
  },
  categories: {
    class: false,
    event: false,
    teacher: false,
    dj: false,
    supplier: false,
    venue: false,
  },
  keywords: "",
});

const ROLE_COLORS: Record<string, string> = {
  venue: "rgb(233, 64, 87)",
  supplier: "rgb(142,0,125)",
  teacher: "rgb(46,117,182)",
  dj: "rgb(255,207,0)",
  "event coordinator": "rgb(0, 153, 132)",
};

/** First non-empty `subcategory` entry, lower-cased: the event type for events, the partner role for partners. */
const getSubcategoryKey = (marker: Pick<MapMarker, "subcategory">): string => {
  const first = marker.subcategory?.find((entry) => entry !== null && entry !== undefined);
  return first === undefined || first === null ? "" : String(first).toLowerCase();
};

const colorMarker = (marker: MapMarker): MapMarker => {
  if (marker.title === "My Pin" && !!marker.name) {
    marker.title = marker.name;
  }
  const category = marker.category.toLowerCase();
  if (category === "event") {
    const eventType = getSubcategoryKey(marker) || "event";
    marker.color = "rgb(0, 153, 132)";
    if (eventType === "class") marker.color = "lightblue";
    if (eventType === "party") marker.color = "lightcoral";
  }
  // events fall through to the role colours too (an event whose type equals a partner role gets that colour)
  if (category === "event" || category === "partner") {
    const roleColor = ROLE_COLORS[getSubcategoryKey(marker)];
    if (roleColor) marker.color = roleColor;
  }
  return marker;
};

const getFilteredMarkers = (rawMarkers: MapMarker[], filters: MapFilters): MapMarker[] => {
  const endDateFilter = filters.dateRange?.end || isoDate(new Date(new Date().setDate(new Date().getDate() + 70)));

  return rawMarkers.filter((marker) => {
    const { start_time: startDate, end_time: endDate, category, keywords } = marker;

    // Respect the `oldEvents` toggle: if it's false, filter out past items.
    // An event stays visible (and its tickets purchasable) until it has ended.
    const closeTime = endDate || startDate;
    if (!filters.oldEvents && closeTime && new Date(closeTime) < new Date()) {
      return false;
    }

    // Check if the marker falls within the date range (only when dates exist)
    if (startDate && new Date(startDate) > new Date(endDateFilter)) return false;

    // Check categories, include all if no categories are selected
    const anyCategorySelected = Object.keys(filters.categories).some((cat) => filters.categories[cat]);
    if (anyCategorySelected) {
      const lcategory = category ? String(category).toLowerCase() : "";
      // `event_type` is not part of the pins response, so only the category and role/type can match
      const subcategory = getSubcategoryKey(marker);
      if (!filters.categories[lcategory] && !filters.categories[subcategory]) {
        return false;
      }
    }

    // Check keywords, include all if no keywords are provided
    if (filters.keywords) {
      const markerKeywords = keywords
        ? String(keywords)
            .toLowerCase()
            .split(",")
            .map((s) => s.trim())
        : [];
      const filterKeywords = String(filters.keywords)
        .toLowerCase()
        .split(",")
        .map((s) => s.trim());
      if (!filterKeywords.some((keyword) => markerKeywords.includes(keyword))) {
        return false;
      }
    }

    return true;
  });
};

export const MapProvider = ({ children }: MapProviderProps) => {
  const [center, setCenter] = useState<LatLngTuple>([-26.20227, 28.04363]);
  const [zoom, setZoom] = useState(14);
  const { latlng } = useGeoLocation();
  const [rawMarkers, setRawMarkers] = useState<MapMarker[]>([]);
  const [searchArea, setSearchArea] = useState<MapSearchArea>([
    [null, null],
    [null, null],
  ]);
  const [filters, setFilters] = useState<MapFilters>(defaultFilters());

  const clearFilters = () => {
    setFilters(defaultFilters());
  };

  const fetchMarkers = async () => {
    const [[latNw, lngNw], [latSe, lngSe]] = searchArea;
    if (latNw !== null && lngNw !== null && latSe !== null && lngSe !== null) {
      try {
        const data = await apiFetch<MapMarker[]>(
          process.env.REACT_APP_KLOKO_API,
          `/getmappins.php?lat_nw=${latNw}&lng_nw=${lngNw}&lat_se=${latSe}&lng_se=${lngSe}`,
        );
        setRawMarkers(data.map(colorMarker));
      } catch (error) {
        console.error("Error fetching markers:", error);
      }
    }
  };

  const searchMapArea = (lat: number, lng: number, lat2: number, lng2: number) => {
    setSearchArea([
      [lat, lng],
      [lat2, lng2],
    ]);
  };

  useEffect(() => {
    fetchMarkers();
  }, [searchArea]);

  const centerMap = useCallback(
    (lat: number, lng: number) => {
      setCenter([lat, lng]);
    },
    [latlng],
  );

  const centerMapOnCurrentLocation = useCallback(() => {
    if (latlng) {
      setCenter([latlng.latitude, latlng.longitude]);
    }
  }, [latlng]);

  const setLocation = useCallback((lat: number, lng: number) => {
    setCenter([lat, lng]);
  }, []);

  const addMarker = (lat: number, lng: number, title: string) => {
    setRawMarkers((current) => [
      ...current,
      { pinid: `local-${current.length}`, id: -1, lat, lng, title, name: "", category: "pin", offerings: [], subcategory: [] },
    ]);
  };

  const markers = getFilteredMarkers(rawMarkers, filters);

  const values = useMemo<MapContextValue>(
    () => ({
      center,
      setCenter,
      zoom,
      setZoom,
      centerMapOnCurrentLocation,
      setLocation,
      markers,
      addMarker,
      centerMap,
      filters,
      setFilters,
      clearFilters,
      searchMapArea,
    }),
    [center, setCenter, zoom, centerMapOnCurrentLocation, setLocation, markers, addMarker, centerMap, filters, setFilters, clearFilters],
  );

  return <MapContext.Provider value={values}>{children}</MapContext.Provider>;
};

export default MapProvider;
