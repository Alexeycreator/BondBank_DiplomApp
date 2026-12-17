import React from "react";

export interface TableColumn<T> {
  key: string;
  title: React.ReactNode;
  render?: (item: T, index: number) => React.ReactNode;
  onClick?: () => void;
  className?: string;
  headerClassName?: string;
}