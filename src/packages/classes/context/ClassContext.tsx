import { createContext, useContext, useState, useEffect, useRef } from "react";
import { addDays, addMonths, addWeeks, isBefore, startOfDay } from "date-fns";
import { useTenant } from "../../tenant/context/usetenant";
import { useUser } from "../../auth/context/useuser";
import { apiFetch } from "../../../functions/apifetch";
import {
  ClassContextType,
  ClassItem,
  ClassProviderProps,
  ClassRole,
  ClassSearchRequest,
  ClassSubmitData,
} from "../classes.types";

const ClassContext = createContext<ClassContextType | undefined>(undefined);

const useDebounce = <TArgs extends unknown[]>(callback: (...args: TArgs) => void, delay: number) => {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const debouncedFunction = (...args: TArgs) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      callback(...args);
    }, delay);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return debouncedFunction;
};

/** The submitted class plus one copy per repeat date (when a repeat pattern is enabled). */
const generateRepeatedClasses = (newClass: ClassSubmitData): ClassSubmitData[] => {
  if (!newClass.repeatPattern?.enabled) return [newClass];

  const repeatedClasses = [newClass];
  const startDate = new Date(newClass.start_time);
  const endDate = new Date(newClass.end_time);
  const untilDate = new Date(newClass.repeatPattern.until);
  let currentDate = startDate;

  while (isBefore(startOfDay(currentDate), startOfDay(untilDate))) {
    let nextDate: Date;
    switch (newClass.repeatPattern.type) {
      case "weekly":
        nextDate = addWeeks(currentDate, 1);
        break;
      case "monthly":
        nextDate = addMonths(currentDate, 1);
        break;
      case "daily":
      default:
        nextDate = addDays(currentDate, 1);
        break;
    }

    const timeDiff = endDate.getTime() - startDate.getTime();
    repeatedClasses.push({
      ...newClass,
      start_time: nextDate,
      end_time: new Date(nextDate.getTime() + timeDiff),
    });

    currentDate = nextDate;
  }

  return repeatedClasses;
};

export const ClassProvider = ({ children, currentRole }: ClassProviderProps) => {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<ClassRole>(currentRole);
  const { tenant } = useTenant();
  const { token } = useUser();

  const api = process.env.REACT_APP_KLOKO_API;
  if (!api) {
    throw new Error("ClassProvider: REACT_APP_KLOKO_API environment variable is required");
  }

  // The kloko API reads the bearer token rather than the `token` header used elsewhere.
  const authHeaders = { Authorization: `Bearer ${token}` };

  const fetchClasses = async (searchValue: string) => {
    try {
      const data = await apiFetch<ClassItem[], ClassSearchRequest>(
        api,
        role === "teacher" ? "api.php/myclasses" : "api.php/classes",
        { method: "POST", body: { search: searchValue }, tenant, headers: authHeaders },
      );
      setClasses(data);
    } catch (error) {
      console.error("Error fetching classes:", error);
    }
  };

  const debouncedFetchClasses = useDebounce(fetchClasses, 300);

  useEffect(() => {
    debouncedFetchClasses(search);
  }, [search, tenant, token, role]);

  const addClass = async (newClass: ClassSubmitData) => {
    const repeatedClasses = generateRepeatedClasses(newClass);

    const results = await Promise.all(
      repeatedClasses.map(async (cls): Promise<ClassItem | undefined> => {
        try {
          const data = await apiFetch<Partial<ClassItem>, ClassSubmitData>(api, "api.php/event", {
            method: "POST",
            body: cls,
            tenant,
            headers: authHeaders,
          });
          return { ...cls, ...data } as unknown as ClassItem;
        } catch (error) {
          console.error(`Failed to post class "${cls.title}":`, error);
          return undefined;
        }
      }),
    );

    const successfulClasses = results.filter((cls): cls is ClassItem => cls !== undefined);
    setClasses((prev) => [...prev, ...successfulClasses]);
  };

  const updateClass: ClassContextType["updateClass"] = (id, updatedClass) => {
    apiFetch<unknown, typeof updatedClass>(api, `api.php/event/${id}`, {
      method: "PUT",
      body: updatedClass,
      tenant,
      headers: authHeaders,
    }).catch((error) => console.error("Error updating class:", error));
    setClasses((prev) =>
      prev.map((cls) => (cls.id === id ? ({ ...cls, ...updatedClass } as unknown as ClassItem) : cls)),
    );
  };

  const deleteClass = (id: number) => {
    setClasses((prev) => prev.filter((cls) => cls.id !== id));
  };

  return (
    <ClassContext.Provider value={{ classes, addClass, updateClass, deleteClass, search, setSearch, role, setRole }}>
      {children}
    </ClassContext.Provider>
  );
};

export const useClasses = () => {
  const context = useContext(ClassContext);
  if (context === undefined) {
    throw new Error("useClasses must be used within a ClassProvider");
  }
  return context;
};
