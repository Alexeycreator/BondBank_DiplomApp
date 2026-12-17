import React, { useMemo } from "react";
import styles from "./DataTable.module.css";
import Spinner from "../spinner/Spinner";
import { useTableVirtualization } from "../../hooks/useTableVirtualization";
import { DataTableRow } from "./DataTableRow";
import type { TableColumn } from "./types";

export type { TableColumn } from "./types";

interface DataTableProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  keyExtractor: (item: T) => string | number;
  onRowClick?: (item: T) => void;
  rowClassName?: (item: T) => string;
  emptyMessage?: string;
  startIndex?: number;
  isLoading?: boolean;
  virtualizeThreshold?: number;
  rowHeight?: number;
  maxBodyHeight?: number;
}

const DEFAULT_ROW_HEIGHT = 42;
const DEFAULT_MAX_BODY_HEIGHT = 560;
const DEFAULT_VIRTUALIZE_THRESHOLD = 80;

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  onRowClick,
  rowClassName,
  emptyMessage = "Данных нет",
  startIndex = 1,
  isLoading = false,
  virtualizeThreshold = DEFAULT_VIRTUALIZE_THRESHOLD,
  rowHeight = DEFAULT_ROW_HEIGHT,
  maxBodyHeight = DEFAULT_MAX_BODY_HEIGHT,
}: DataTableProps<T>) {
  const useVirtual = !isLoading && data.length >= virtualizeThreshold;

  const { startIndex: virtStart, endIndex: virtEnd, offsetY, totalHeight, onScroll } =
    useTableVirtualization({
      rowCount: data.length,
      rowHeight,
      viewportHeight: maxBodyHeight,
    });

  const visibleData = useMemo(
    () => (useVirtual ? data.slice(virtStart, virtEnd) : data),
    [data, useVirtual, virtStart, virtEnd],
  );

  const bottomSpacer = useVirtual
    ? Math.max(0, totalHeight - offsetY - visibleData.length * rowHeight)
    : 0;

  return (
    <div className={styles.tableShell} role="region" aria-label="Таблица данных">
      <div
        className={`${styles.tableViewport} ${useVirtual ? styles.tableViewportVirtual : ""}`}
        style={useVirtual ? { maxHeight: maxBodyHeight } : undefined}
        onScroll={useVirtual ? onScroll : undefined}
      >
        <table className={styles.appTable}>
          <thead>
            <tr>
              {columns.map((col, index) => (
                <th
                  key={col.key || index}
                  scope="col"
                  className={`${styles.headCell} ${col.headerClassName || ""} ${
                    col.onClick ? styles.sortable : ""
                  }`}
                  onClick={col.onClick}
                >
                  <span className={styles.headCellText}>{col.title}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={columns.length} className={styles.stateCell}>
                  <Spinner size="medium" variant="primary" label="Загрузка данных..." />
                </td>
              </tr>
            ) : data.length > 0 ? (
              <>
                {useVirtual && offsetY > 0 && (
                  <tr aria-hidden className={styles.spacerRow}>
                    <td
                      colSpan={columns.length}
                      style={{ height: offsetY, padding: 0, border: "none" }}
                    />
                  </tr>
                )}
                {visibleData.map((item, rowIndex) => {
                  const absoluteIndex = useVirtual ? virtStart + rowIndex : rowIndex;
                  return (
                    <DataTableRow
                      key={keyExtractor(item)}
                      item={item}
                      rowNum={startIndex + absoluteIndex}
                      columns={columns}
                      onRowClick={onRowClick}
                      rowClassName={rowClassName}
                      zebra={absoluteIndex % 2 === 1}
                    />
                  );
                })}
                {useVirtual && bottomSpacer > 0 && (
                  <tr aria-hidden className={styles.spacerRow}>
                    <td
                      colSpan={columns.length}
                      style={{ height: bottomSpacer, padding: 0, border: "none" }}
                    />
                  </tr>
                )}
              </>
            ) : (
              <tr>
                <td colSpan={columns.length} className={styles.stateCell}>
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}