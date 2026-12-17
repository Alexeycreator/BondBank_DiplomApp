import React, { useState, useEffect, useMemo } from "react";
import { Pagination } from "react-bootstrap";
import { FilterListPanel, FilterPopover } from "../filter-popover";
import styles from "./PaginationControl.module.css";

interface PaginationControlProps {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

const PaginationControl: React.FC<PaginationControlProps> = ({
  currentPage,
  totalPages,
  pageSize,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  onPageChange,
  onPageSizeChange,
}) => {
  const [jumpPage, setJumpPage] = useState("");

  useEffect(() => {
    setJumpPage("");
  }, [currentPage]);

  const pageSizeItems = useMemo(
    () =>
      pageSizeOptions.map((size) => ({
        value: String(size),
        label: `${size} строк`,
      })),
    [pageSizeOptions],
  );

  const getPageNumbers = (): (number | "...")[] => {
    const delta = 2;
    const range: number[] = [];
    const rangeWithDots: (number | "...")[] = [];

    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= currentPage - delta && i <= currentPage + delta)
      ) {
        range.push(i);
      }
    }

    let l: number | undefined;
    for (const i of range) {
      if (l !== undefined) {
        if (i - l === 2) {
          rangeWithDots.push(l + 1);
        } else if (i - l > 2) {
          rangeWithDots.push("...");
        }
      }
      rangeWithDots.push(i);
      l = i;
    }

    return rangeWithDots;
  };

  const handleJump = () => {
    const page = Number(jumpPage);
    if (!Number.isNaN(page) && page >= 1 && page <= totalPages) {
      onPageChange(page);
      setJumpPage("");
    }
  };

  if (totalPages <= 1 && pageSize === pageSizeOptions[0]) {
    return null;
  }

  return (
    <div className={styles.paginationContainer}>
      <div className={styles.paginationSection}>
        <span className={styles.label}>На странице</span>
        <div className={styles.pageSizeTrigger}>
          <FilterPopover
            label="Строк на странице"
            summary={String(pageSize)}
            summaryMuted={false}
          >
            <FilterListPanel
              items={pageSizeItems}
              value={String(pageSize)}
              onSelect={(value) => onPageSizeChange(Number(value))}
            />
          </FilterPopover>
        </div>
      </div>

      <div className={styles.paginationCenter}>
        <Pagination className="mb-0">
          <Pagination.Prev
            disabled={currentPage === 1}
            onClick={() => onPageChange(currentPage - 1)}
          />
          {getPageNumbers().map((item, index) =>
            item === "..." ? (
              <Pagination.Ellipsis key={`ellipsis-${index}`} disabled />
            ) : (
              <Pagination.Item
                key={item}
                active={item === currentPage}
                onClick={() => onPageChange(item)}
              >
                {item}
              </Pagination.Item>
            ),
          )}
          <Pagination.Next
            disabled={currentPage === totalPages}
            onClick={() => onPageChange(currentPage + 1)}
          />
        </Pagination>
      </div>

      <div className={styles.paginationSection}>
        <span className={styles.label}>Страница</span>
        <div className={styles.jumpInputGroup}>
          <input
            type="number"
            min={1}
            max={totalPages}
            value={jumpPage}
            onChange={(e) => setJumpPage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleJump();
              }
            }}
            onBlur={() => setJumpPage("")}
            placeholder={`1–${totalPages}`}
            className={styles.jumpInput}
            aria-label="Номер страницы"
          />
        </div>
        <button type="button" className={styles.jumpButton} onClick={handleJump}>
          Перейти
        </button>
        <span className={styles.label}>из {totalPages}</span>
      </div>
    </div>
  );
};

export default PaginationControl;