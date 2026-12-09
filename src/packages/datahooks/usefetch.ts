import { useState, useEffect, useCallback } from "react";
import useUser from "../auth/context/useuser";
import useTenant from "../tenant/context/usetenant";
import { DataRow, FetchOptions, FetchState } from "./datahooks.types";

const useFetch = <T extends DataRow = DataRow>(url: string | undefined, options?: FetchOptions): FetchState<T> => {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | false>(false);
  const { token } = useUser();
  const { tenant } = useTenant();

  const fetchData = (): AbortController => {
    setLoading(true);

    const controller = new AbortController();
    const signal = controller.signal;
    const headers: Record<string, string> = { ...options?.headers };
    if (!headers.token) {
      headers.token = token ?? "";
      headers.Authorization = `Bearer ${token}`;
    }
    if (!headers.APP_ID) {
      headers.APP_ID = tenant;
    }
    fetch(url ?? "", {
      signal,
      headers: {
        ...headers,
        "Content-Type": "application/json",
      },
    })
      .then((response) => response.json() as Promise<T | T[]>)
      .then((json) => {
        setData(Array.isArray(json) ? json : [json]);
        setLoading(false);
      })
      .catch((err: unknown) => {
        // an aborted request means the url changed or the component unmounted; not a failure
        if (signal.aborted) return;
        setError(err instanceof Error ? err : new Error(String(err)));
      })
      .finally(() => {
        if (!signal.aborted) setLoading(false);
      });
    return controller;
  };

  useEffect(() => {
    if (url) {
      const controller = fetchData();

      return () => {
        controller.abort();
      };
    }
    setData([]);
    return undefined;
  }, [url]);

  // mutates in memory record, does not save to database
  const mutate = useCallback(
    (field: keyof T & string, value: unknown, newRecord: T) => {
      const newData = data.map((row) => (row[field] === value ? newRecord : row));
      if (data.find((row) => row[field] === value) === undefined) {
        newData.push(newRecord);
      }
      setData(newData);
    },
    [data],
  );

  const remove = useCallback(
    (field: keyof T & string, value: unknown) => {
      setData(data.filter((row) => row[field] !== value));
    },
    [data],
  );

  return {
    data,
    mutate,
    remove,
    isLoading: loading,
    isError: error,
    refetch: fetchData,
    url,
  };
};

export default useFetch;
