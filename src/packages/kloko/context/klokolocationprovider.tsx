import { createContext, useState, useEffect, useMemo } from "react";
import { apiFetch } from "../../../functions/apifetch";
import {
  KlokoLocation,
  KlokoLocationContextType,
  KlokoLocationInput,
  KlokoProviderProps,
  KlokoUserLocation,
} from "../kloko.types";

export const KlokoLocationContext = createContext<KlokoLocationContextType | undefined>(undefined);

/** Locations the logged-in user has saved, plus a cache of every location looked up by id. */
export const KlokoLocationProvider = ({ children, user, tenant, token }: KlokoProviderProps) => {
  const [userLocations, setUserLocations] = useState<KlokoUserLocation[]>([]);
  const [locations, setLocations] = useState<Record<number, KlokoLocation>>({});
  const [loading, setLoading] = useState(false);

  const api = process.env.REACT_APP_KLOKO_API;
  if (!api) {
    throw new Error("KlokoLocationProvider: REACT_APP_KLOKO_API environment variable is required");
  }

  const request = <TResponse, TBody = undefined>(path: string, method: "GET" | "POST" | "PUT" | "DELETE" = "GET", body?: TBody) =>
    apiFetch<TResponse, TBody>(api, path, {
      method,
      body,
      tenant,
      token,
      headers: { Authorization: `Bearer ${token}` },
    });

  const fetchUserLocations = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const data = await request<KlokoUserLocation[]>(`api.php/user/${user.id}/locations`);
      setUserLocations(data);
      // Populate locations cache
      const locationsCache: Record<number, KlokoLocation> = {};
      data.forEach((location) => {
        locationsCache[location.id] = location;
      });
      setLocations(locationsCache);
    } catch (error) {
      console.error("Error fetching user locations:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (user) {
      fetchUserLocations();
    }
  }, [user]);

  const getLocationById = async (id: number) => {
    if (locations[id]) {
      return locations[id]; // Return from cache if available
    }
    try {
      const location = await request<KlokoLocation>(`api.php/location/${id}`);
      setLocations((prev) => ({ ...prev, [id]: location })); // Add to cache
      return location;
    } catch (error) {
      console.error("Error fetching location by ID:", error);
    }
  };

  const createUserLocation = async (locationData: KlokoLocationInput) => {
    if (!user) return;
    try {
      // First create the location
      const created = await request<KlokoLocation | KlokoLocation[], KlokoLocationInput>("api.php/location", "POST", locationData);
      const newLocation = Array.isArray(created) ? created[0] : created;

      // Then link it to the user
      await request("api.php/user_location", "POST", {
        user_id: user.id,
        location_id: newLocation.id,
        default: locationData.default || false,
      });
      setLocations((prev) => ({ ...prev, [newLocation.id]: newLocation }));
      fetchUserLocations();
    } catch (error) {
      console.error("Error creating user location:", error);
    }
  };

  const updateUserLocation = async (id: number, locationData: Partial<KlokoLocationInput>) => {
    try {
      // Update the location only
      const updatedLocation = await request<KlokoLocation, Partial<KlokoLocationInput>>(`api.php/location/${id}`, "PUT", locationData);
      setLocations((prev) => ({ ...prev, [id]: updatedLocation }));
      fetchUserLocations();
    } catch (error) {
      console.error("Error updating user location:", error);
    }
    try {
      // Update the location default
      await request("api.php/setUserDefaultLocation", "POST", { id, default: locationData.default });
    } catch (error) {
      console.error("Error setting default location:", error);
    }
  };

  const deleteUserLocation = async (id: number) => {
    try {
      await request(`api.php/location/${id}`, "DELETE");
      setUserLocations((prev) => prev.filter((location) => location.id !== id));
      setLocations((prev) => {
        const newLocations = { ...prev };
        delete newLocations[id];
        return newLocations;
      });
    } catch (error) {
      console.error("Error deleting user location:", error);
    }
  };

  const values = useMemo<KlokoLocationContextType>(
    () => ({
      userLocations,
      loading,
      locations,
      getLocationById,
      createUserLocation,
      updateUserLocation,
      deleteUserLocation,
    }),
    [userLocations, loading, locations, user, tenant, token],
  );

  return <KlokoLocationContext.Provider value={values}>{children}</KlokoLocationContext.Provider>;
};

export default KlokoLocationProvider;
