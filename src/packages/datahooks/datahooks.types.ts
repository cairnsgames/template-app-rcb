/** A fetched record. Domain callers narrow this with their own row type via the hooks' generic parameter. */
export type DataRow = Record<string, unknown>;

export type SortDirection = "asc" | "desc";

export type FetchOptions = {
  /** Extra request headers. `token`, `Authorization` and `APP_ID` are added when absent. */
  headers?: Record<string, string>;
};

export type FetchState<T extends DataRow = DataRow> = {
  data: T[];
  /** Replaces the row where `row[field] === value` with `newRecord` (appends when none match). In memory only. */
  mutate: (field: keyof T & string, value: unknown, newRecord: T) => void;
  /** Removes rows where `row[field] === value`. In memory only. */
  remove: (field: keyof T & string, value: unknown) => void;
  isLoading: boolean;
  /** `false` while there is no error, otherwise the error. */
  isError: Error | false;
  refetch: () => AbortController;
  url: string | undefined;
};

export type FilterState<T extends DataRow = DataRow> = {
  data: T[];
  filterValue: string;
  setFilterValue: (value: string) => void;
};

export type SortState<T extends DataRow = DataRow> = {
  data: T[];
  sortField: string;
  /** Selecting the current field again toggles the direction. */
  setSortField: (field: string) => void;
  sortDirection: SortDirection;
  setSortDirection: (direction: SortDirection) => void;
};

export type PaginationState<T extends DataRow = DataRow> = {
  data: T[];
  itemsPerPage: number;
  setItemsPerPage: (count: number) => void;
  nextPage: () => void;
  prevPage: () => void;
  jumpToPage: (page: number) => void;
  page: number;
  setPage: (page: number) => void;
  maxPage: number;
};

export type DataState<T extends DataRow = DataRow> = {
  rawData: T[];
  data: T[];
  mutate: FetchState<T>["mutate"];
  remove: FetchState<T>["remove"];
  refetch: FetchState<T>["refetch"];
  isLoading: boolean;
  isError: Error | false;
  filterValue: string;
  setFilterValue: FilterState<T>["setFilterValue"];
  sortField: string;
  setSortField: SortState<T>["setSortField"];
  sortDirection: SortDirection;
  setSortDirection: SortState<T>["setSortDirection"];
  itemsPerPage: number;
  setItemsPerPage: PaginationState<T>["setItemsPerPage"];
  nextPage: () => void;
  prevPage: () => void;
  jumpPage: PaginationState<T>["jumpToPage"];
  page: number;
  setPage: PaginationState<T>["setPage"];
  maxPage: number;
};
