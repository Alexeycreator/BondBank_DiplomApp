import { SortField } from "./types";

export const BOND_SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "", label: "Без сортировки" },
  { value: "name:asc", label: "Название (А → Я)" },
  { value: "name:desc", label: "Название (Я → А)" },
  { value: "isin:asc", label: "ISIN (А → Я)" },
  { value: "isin:desc", label: "ISIN (Я → А)" },
  { value: "type:asc", label: "Биржа (А → Я)" },
  { value: "type:desc", label: "Биржа (Я → А)" },
  { value: "price:asc", label: "Цена (возр.)" },
  { value: "price:desc", label: "Цена (убыв.)" },
  { value: "yield:asc", label: "Доходность (возр.)" },
  { value: "yield:desc", label: "Доходность (убыв.)" },
  { value: "maturity:asc", label: "Погашение (раньше → позже)" },
  { value: "maturity:desc", label: "Погашение (позже → раньше)" },
];

export function sortValueFromState(
  field: SortField | null,
  direction: "asc" | "desc" | null,
): string {
  if (!field || !direction) return "";
  return `${field}:${direction}`;
}

export function parseSortValue(value: string): {
  field: SortField | null;
  direction: "asc" | "desc" | null;
} {
  if (!value) return { field: null, direction: null };
  const [field, direction] = value.split(":");
  if (direction !== "asc" && direction !== "desc") {
    return { field: null, direction: null };
  }
  return { field: field as SortField, direction };
}