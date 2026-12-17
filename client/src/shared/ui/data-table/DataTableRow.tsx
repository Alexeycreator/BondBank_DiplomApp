import React from "react";
import styles from "./DataTable.module.css";
import type { TableColumn } from "./types";

interface DataTableRowProps<T> {
  item: T;
  rowNum: number;
  columns: TableColumn<T>[];
  onRowClick?: (item: T) => void;
  rowClassName?: (item: T) => string;
  zebra: boolean;
}

export function DataTableRow<T>({
  item,
  rowNum,
  columns,
  onRowClick,
  rowClassName,
  zebra,
}: DataTableRowProps<T>) {
  const customClass = rowClassName ? rowClassName(item) : "";
  return (
    <tr
      onClick={() => onRowClick?.(item)}
      className={`${styles.bodyRow} ${zebra ? styles.bodyRowEven : ""} ${
        customClass
      } ${onRowClick ? styles.clickable : ""}`}
    >
      {columns.map((col, colIndex) => (
        <td
          key={col.key || colIndex}
          className={`${styles.bodyCell} ${col.className || ""}`}
        >
          {col.render
            ? col.render(item, rowNum)
            : (item[col.key as keyof T] as React.ReactNode)}
        </td>
      ))}
    </tr>
  );
}