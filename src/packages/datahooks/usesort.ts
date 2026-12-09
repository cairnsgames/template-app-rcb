import { useState } from "react";
import { DataRow, SortDirection, SortState } from "./datahooks.types";

const useSort = <T extends DataRow = DataRow>(data: T[]): SortState<T> => {
  const [field, setField] = useState("");
  const [direction, setDirection] = useState<SortDirection>("asc");

  const setSortField = (fieldToSort: string) => {
    if (fieldToSort === field) {
      setDirection(direction === "asc" ? "desc" : "asc");
    } else {
      setField(fieldToSort);
    }
  };

  const sortedData = !field
    ? data
    : [...data].sort((a, b) => {
        const left = a[field] as string | number;
        const right = b[field] as string | number;
        if (left < right) {
          return direction === "asc" ? -1 : 1;
        }
        if (left > right) {
          return direction === "asc" ? 1 : -1;
        }
        return 0;
      });

  return {
    data: sortedData,
    sortField: field,
    setSortField,
    sortDirection: direction,
    setSortDirection: setDirection,
  };
};

export default useSort;
