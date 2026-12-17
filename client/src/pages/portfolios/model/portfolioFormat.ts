import { ApiRequestError } from "../../../shared/api/client";

export const formatPortfolioDate = (date: string): string => {
  const parsedDate = new Date(date);
  return Number.isNaN(parsedDate.getTime())
    ? date
    : parsedDate.toLocaleDateString("ru-RU", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });
};

export const getPortfolioErrorMessage = (error: unknown): string =>
  error instanceof ApiRequestError
    ? error.serverMessage || error.message
    : error instanceof Error
      ? error.message
      : "Не удалось загрузить данные";

export interface PortfolioHistoryPoint {
  id: number;
  date: string;
  totalValue: number;
  yield: number;
}