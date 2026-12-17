import React from "react";
import styles from "./FilterPopover.module.css";

interface FilterListPanelProps {
  items: { value: string; label: string }[];
  value: string;
  onSelect: (value: string) => void;
  emptyLabel?: string;
}

export const FilterListPanel: React.FC<FilterListPanelProps> = ({
  items,
  value,
  onSelect,
  emptyLabel = "Нет вариантов",
}) => (
  <ul className={styles.list}>
    {items.length === 0 ? (
      <li className={`${styles.listItem} ${styles.triggerMuted}`}>{emptyLabel}</li>
    ) : (
      items.map((item) => (
        <li key={item.value || "__all"}>
          <button
            type="button"
            className={`${styles.listItem} ${styles.listItemButton} ${
              value === item.value ? styles.listItemSelected : ""
            }`}
            onClick={() => onSelect(item.value)}
          >
            {item.label}
          </button>
        </li>
      ))
    )}
  </ul>
);