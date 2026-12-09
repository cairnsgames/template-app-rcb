import useFetch from "./usefetch";
import useFilter from "./usefilter";
import usePagination from "./usepagination";
import useSort from "./usesort";
import { DataRow, DataState, FetchOptions } from "./datahooks.types";

const useData = <T extends DataRow = DataRow>(
  url: string | undefined,
  defaultFilterFields: string[] = ["name"],
  options: FetchOptions = {},
): DataState<T> => {
  const { data: rawData, mutate, remove, isLoading, isError, refetch } = useFetch<T>(url, options);

  const { data: filteredData, filterValue, setFilterValue } = useFilter<T>(rawData, defaultFilterFields);

  const { data: sortedData, sortField, setSortField, sortDirection, setSortDirection } = useSort<T>(filteredData);

  const {
    data: currentData,
    itemsPerPage,
    setItemsPerPage,
    nextPage,
    prevPage,
    jumpToPage,
    page,
    setPage,
    maxPage,
  } = usePagination<T>(sortedData);

  return {
    rawData,
    data: currentData,
    mutate,
    remove,
    refetch,
    isLoading,
    isError,
    filterValue,
    setFilterValue,
    sortField,
    setSortField,
    sortDirection,
    setSortDirection,
    itemsPerPage,
    setItemsPerPage,
    nextPage,
    prevPage,
    jumpPage: jumpToPage,
    page,
    setPage,
    maxPage,
  };
};

export default useData;
