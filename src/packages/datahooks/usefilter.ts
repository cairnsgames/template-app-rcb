import { useState } from "react";
import { DataRow, FilterState } from "./datahooks.types";

const useFilter = <T extends DataRow = DataRow>(data: T[], fields: string[]): FilterState<T> => {
  const [value, setValue] = useState("");

  const setValidatedValue = (newValue: string) => {
    if (typeof newValue === "string") {
      setValue(newValue);
    }
  };

  let filteredData = data;
  if (value) {
    filteredData = data.filter((item) =>
      fields.some((field) => {
        if (!item[field]) return false;
        return String(item[field]).toLowerCase().indexOf(value.toLowerCase()) > -1;
      }),
    );
  }

  return {
    data: filteredData,
    filterValue: value,
    setFilterValue: setValidatedValue,
  };
};

export default useFilter;
