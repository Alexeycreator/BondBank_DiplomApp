import { useEffect, useMemo, useState } from "react";
import { BondView } from "../../../entities/bond/model/bonds";
import { SortDirection, SortField } from "../model/types";
import { parseSortValue, sortValueFromState } from "../model/sortOptions";

interface UseBondsListControlsParams {
  bondsData: BondView[];
  serverBonds: BondView[];
  searchType: string;
  searchIsin: string;
  pageFromUrl: number;
  searchParams: URLSearchParams;
  updateParams: (patch: Record<string, string | null>) => void;
}

export function useBondsListControls({
  bondsData,
  serverBonds,
  searchType,
  searchIsin,
  pageFromUrl,
  searchParams,
  updateParams,
}: UseBondsListControlsParams) {
  const [currentPage, setCurrentPage] = useState(pageFromUrl);
  const [pageSize, setPageSize] = useState(50);
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);

  useEffect(() => {
    setCurrentPage(pageFromUrl);
  }, [pageFromUrl]);

  const displayBonds = useMemo(() => {
    if (searchType || searchIsin) return serverBonds;
    return bondsData;
  }, [serverBonds, bondsData, searchType, searchIsin]);

  const sortedBonds = useMemo(() => {
    if (!sortField || !sortDirection) return displayBonds;
    const direction = sortDirection === "asc" ? 1 : -1;
    return [...displayBonds].sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      if (aVal === null && bVal === null) return 0;
      if (aVal === null) return 1;
      if (bVal === null) return -1;
      if (typeof aVal === "number" && typeof bVal === "number")
        return (aVal - bVal) * direction;
      return String(aVal).localeCompare(String(bVal), "ru") * direction;
    });
  }, [displayBonds, sortField, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sortedBonds.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedBonds = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedBonds.slice(start, start + pageSize);
  }, [sortedBonds, safePage, pageSize]);

  useEffect(() => {
    setCurrentPage(1);
    if (searchParams.has("page")) updateParams({ page: null });
  }, [searchType, searchIsin, updateParams]);

  const handlePageChange = (page: number) => {
    const clamped = Math.min(Math.max(1, page), totalPages);
    if (clamped === safePage) return;
    updateParams({ page: clamped === 1 ? null : String(clamped) });
    setCurrentPage(clamped);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    updateParams({ page: null });
    setCurrentPage(1);
  };

  const sortValue = sortValueFromState(sortField, sortDirection);

  const handleToolbarSort = (value: string) => {
    const parsed = parseSortValue(value);
    setSortField(parsed.field);
    setSortDirection(parsed.direction);
  };

  const handleSort = (field: SortField) => {
    if (sortField !== field) {
      setSortField(field);
      setSortDirection("asc");
      return;
    }
    if (sortDirection === "asc") setSortDirection("desc");
    else if (sortDirection === "desc") {
      setSortField(null);
      setSortDirection(null);
    } else setSortDirection("asc");
  };

  const getSortIcon = (field: SortField): string => {
    if (sortField !== field) return "⇅";
    if (sortDirection === "asc") return "▲";
    if (sortDirection === "desc") return "▼";
    return "⇅";
  };

  const resetSort = () => {
    setSortField(null);
    setSortDirection(null);
  };

  return {
    sortedBonds,
    paginatedBonds,
    safePage,
    totalPages,
    pageSize,
    sortValue,
    handlePageChange,
    handlePageSizeChange,
    handleToolbarSort,
    handleSort,
    getSortIcon,
    resetSort,
  };
}