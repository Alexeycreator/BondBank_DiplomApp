import React from "react";
import styles from "./FilterPopover.module.css";

export const FilterToolbar: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => <div className={styles.toolbar}>{children}</div>;

export const FiltersCard: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => <div className={styles.filtersCard}>{children}</div>;