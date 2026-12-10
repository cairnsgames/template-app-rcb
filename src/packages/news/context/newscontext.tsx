import { createContext, useContext, useState, useEffect } from "react";
import { useUser } from "../../auth/context/useuser";
import useTenant from "../../tenant/context/usetenant";
import { useToast } from "../../toasts/usetoast";
import { apiFetch } from "../../../functions/apifetch";
import {
  CreateNewsItemRequest,
  LocalNewsRequest,
  NewsContextValue,
  NewsFilters,
  NewsItem,
  NewsListResponse,
  NewsLocation,
  NewsProviderProps,
  UpdateNewsItemRequest,
} from "../news.types";

const NewsContext = createContext<NewsContextValue | undefined>(undefined);

export const useNews = () => {
  const context = useContext(NewsContext);
  if (!context) {
    throw new Error("useNews was used outside of its Provider");
  }
  return context;
};

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : String(err));

export const NewsProvider = ({ children }: NewsProviderProps) => {
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [myNewsItems, setMyNewsItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<NewsFilters>({ newItemsOnly: true });
  const [location, setLocation] = useState<NewsLocation | null>(null);

  const { addToast } = useToast();

  const { tenant } = useTenant();
  const { user, token } = useUser();

  if (!process.env.REACT_APP_NEWS_API) {
    throw new Error("NewsProvider: REACT_APP_NEWS_API environment variable is required");
  }
  const api = process.env.REACT_APP_NEWS_API;

  const fetchLocalNews = async (
    lat?: number | string | null,
    lng?: number | string | null,
    distance = 50000,
  ) => {
    setLoading(true);
    setError(null);

    try {
      const body: LocalNewsRequest = { distance: distance || 50000 };

      // Only include lat/lng if provided
      if (lat !== undefined && lat !== null) {
        body.lat = Number(lat);
      }
      if (lng !== undefined && lng !== null) {
        body.lng = Number(lng);
      }

      const data = await apiFetch<NewsListResponse, LocalNewsRequest>(api, "api.php/localnews", {
        method: "POST",
        body,
        tenant,
        headers: { Authorization: `Bearer ${token}` },
      });
      setNewsItems(data);
    } catch (err) {
      setError(errorMessage(err));
      console.error("Error fetching local news:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocalNews();
  }, []);

  useEffect(() => {
    const lat = location?.lat ?? location?.latitude ?? -26.096;
    const lng = location?.lon ?? location?.lng ?? location?.longitude ?? 28.009;
    const distance = location?.distance ?? 50000;
    fetchLocalNews(lat, lng, distance);
  }, [location]);

  const fetchMyNewsItems = async () => {
    if (!user) {
      setError("User not authenticated");
      return;
    }

    setLoading(true);
    try {
      const data = await apiFetch<NewsListResponse>(api, `api.php/user/${user.id}/news`, { tenant, token });
      setMyNewsItems(data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const createNewsItem = async (newsItem: CreateNewsItemRequest) => {
    try {
      await apiFetch<unknown, CreateNewsItemRequest>(api, "api.php/news", {
        method: "POST",
        body: newsItem,
        tenant,
        token,
      });
      addToast("News", "News item created", "success");
      await fetchMyNewsItems();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const updateNewsItem = async (id: number | string, updatedNewsItem: UpdateNewsItemRequest) => {
    try {
      await apiFetch<unknown, UpdateNewsItemRequest>(api, `api.php/news/${id}`, {
        method: "PUT",
        body: updatedNewsItem,
        tenant,
        token,
      });
      addToast("News", "News item updated", "success");
      await fetchMyNewsItems();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const deleteNewsItem = async (id: number | string) => {
    try {
      await apiFetch<unknown>(api, `api.php/news/${id}`, { method: "DELETE", tenant, token });
      addToast("News", "News item deleted", "success");
      await fetchMyNewsItems();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const getNewsById = (id: number | string) => {
    return newsItems.find((item) => item.id === Number(id));
  };

  const today = new Date().toISOString().split("T")[0] + " 00:00:00";
  const news = filters.newItemsOnly ? myNewsItems.filter((item) => item.expires >= today) : myNewsItems;

  const setFilterField: NewsContextValue["setFilterField"] = (field, value) => {
    setFilters((prevFilters) => ({ ...prevFilters, [field]: value }));
  };

  const clearFilters = () => {
    setFilters({ newItemsOnly: true });
  };

  return (
    <NewsContext.Provider
      value={{
        newsItems,
        myNewsItems,
        loading,
        error,
        createNewsItem,
        updateNewsItem,
        deleteNewsItem,
        fetchMyNewsItems,
        fetchLocalNews,
        getNewsById,
        news,
        filters,
        setFilters,
        setFilterField,
        clearFilters,
        location,
        setLocation,
      }}
    >
      {children}
    </NewsContext.Provider>
  );
};
