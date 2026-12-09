import { useState } from "react";

export const DEFAULT_ROWS_PER_PAGE = 9;
export const ROWS_PER_PAGE_OPTIONS = [9, 18, 27];

interface UsePaginationOptions {
  initialPage?: number;
  initialRowsPerPage?: number;
}

export function usePagination({
  initialPage = 0,
  initialRowsPerPage = DEFAULT_ROWS_PER_PAGE,
}: UsePaginationOptions = {}) {
  // State
  const [page, setPage] = useState(initialPage);
  const [rowsPerPage, setRowsPerPage] = useState(initialRowsPerPage);

  // Current page (start)
  const startIndex = page * rowsPerPage;

  // Handle rows per page change
  const handleRowsPerPageChange = (nextRowsPerPage: number) => {
    setRowsPerPage(nextRowsPerPage);
    setPage(0);
  };

  // ResetPage into first page
  const resetPage = () => setPage(0);

  return {
    page,
    rowsPerPage,
    startIndex,
    setPage,
    handleRowsPerPageChange,
    resetPage,
  };
}
