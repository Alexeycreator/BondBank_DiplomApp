import { useMemo, useState } from "react";

export function useClientPagination<T>(
  items: T[],
  initialPageSize = 25,
) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const pageItems = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, safePage, pageSize]);

  const setPage = (page: number) => {
    setCurrentPage(Math.min(Math.max(1, page), totalPages));
  };

  const setSize = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  return {
    pageItems,
    currentPage: safePage,
    totalPages,
    pageSize,
    setPage,
    setSize,
    totalCount: items.length,
  };
}