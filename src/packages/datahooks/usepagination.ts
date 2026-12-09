import { useState } from "react";
import { DataRow, PaginationState } from "./datahooks.types";

const usePagination = <T extends DataRow = DataRow>(
  data: T[],
  defaultItemsPerPage = 1000,
): PaginationState<T> => {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(defaultItemsPerPage);

  const maxPage = data ? Math.ceil(data.length / itemsPerPage) : 0;

  const currentData = data.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const next = () => {
    setCurrentPage((page) => Math.min(page + 1, maxPage));
  };
  const prev = () => {
    setCurrentPage((page) => Math.max(page - 1, 1));
  };
  const jump = (page: number) => {
    const pageNumber = Math.max(1, page);
    setCurrentPage(() => Math.min(pageNumber, maxPage));
  };

  return {
    data: currentData,
    itemsPerPage,
    setItemsPerPage,
    nextPage: next,
    prevPage: prev,
    jumpToPage: jump,
    page: currentPage,
    setPage: setCurrentPage,
    maxPage,
  };
};

export default usePagination;
