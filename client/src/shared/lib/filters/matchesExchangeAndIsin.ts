export interface ExchangeIsinFilterable {
  type: string;
  isin: string;
}

/** Локальная фильтрация по бирже (точное совпадение) и подстроке ISIN. */
export function matchesExchangeAndIsin(
  item: ExchangeIsinFilterable,
  searchType: string,
  searchIsin: string,
): boolean {
  const matchesType =
    searchType === "" ||
    item.type.toLowerCase() === searchType.toLowerCase();
  const query = searchIsin.trim().toLowerCase();
  const matchesIsin =
    query === "" || item.isin.toLowerCase().includes(query);
  return matchesType && matchesIsin;
}