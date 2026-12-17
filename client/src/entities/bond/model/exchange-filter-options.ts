import { BondType } from "./bonds";

/** Короткие подписи для поповеров фильтра «Биржа». */
export const BOND_EXCHANGE_SHORT_LABELS: Record<BondType, string> = {
  lse: "LSE (Любляна)",
  wb: "WB (Вена)",
  sg: "SG (Швейцария)",
  me: "ME (Москва)",
};

const ALL_BOND_TYPES: BondType[] = ["lse", "wb", "sg", "me"];

export type ExchangeFilterOption = { value: string; label: string };

export function bondExchangeFilterOptions(
  types?: BondType[],
): ExchangeFilterOption[] {
  const list = types?.length ? types : ALL_BOND_TYPES;
  return list.map((value) => ({
    value,
    label: BOND_EXCHANGE_SHORT_LABELS[value],
  }));
}