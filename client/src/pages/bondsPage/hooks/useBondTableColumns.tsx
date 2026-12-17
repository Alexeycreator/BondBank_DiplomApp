import { useMemo } from "react";
import { BondView } from "../../../entities/bond/model/bonds";
import { formatBondNumber } from "../../../entities/bond/model/bond-mappers";
import { TableColumn } from "../../../shared/ui/data-table/DataTable";
import { StatusBadge } from "../../../shared/ui/status-badge/StatusBadge";
import { SortField } from "../model/types";
import styles from "../BondsPage.module.css";

interface UseBondTableColumnsParams {
  selectedCurrency: string;
  currencyRatesByCode: Record<string, number>;
  getSortIcon: (field: SortField) => string;
  handleSort: (field: SortField) => void;
}

export function useBondTableColumns({
  selectedCurrency,
  currencyRatesByCode,
  getSortIcon,
  handleSort,
}: UseBondTableColumnsParams): TableColumn<BondView>[] {
  return useMemo(() => {
    const formatPrice = (bond: BondView): string => {
      const fromRate = currencyRatesByCode[bond.currency] ?? 1;
      const toRate = currencyRatesByCode[selectedCurrency] ?? 1;
      return `${formatBondNumber((bond.price * fromRate) / toRate)} ${selectedCurrency}`;
    };

    return [
      { key: "num", title: "№", render: (_item, rowNumber) => rowNumber },
      {
        key: "name",
        title: (
          <>
            Название{" "}
            <span className={styles.sortIcon}>{getSortIcon("name")}</span>
          </>
        ),
        onClick: () => handleSort("name"),
      },
      {
        key: "isin",
        title: (
          <>
            ISIN <span className={styles.sortIcon}>{getSortIcon("isin")}</span>
          </>
        ),
        onClick: () => handleSort("isin"),
        className: styles.isin,
      },
      {
        key: "type",
        title: (
          <>
            Тип <span className={styles.sortIcon}>{getSortIcon("type")}</span>
          </>
        ),
        onClick: () => handleSort("type"),
        render: (bond) => <StatusBadge variantType="type" value={bond.type} />,
      },
      {
        key: "price",
        title: (
          <>
            Цена{" "}
            <span className={styles.headerCurrency}>({selectedCurrency})</span>{" "}
            <span className={styles.sortIcon}>{getSortIcon("price")}</span>
          </>
        ),
        onClick: () => handleSort("price"),
        render: (bond) => formatPrice(bond),
      },
      {
        key: "yield",
        title: (
          <>
            Доходность{" "}
            <span className={styles.sortIcon}>{getSortIcon("yield")}</span>
          </>
        ),
        onClick: () => handleSort("yield"),
        render: (bond) =>
          bond.yield !== null ? (
            <StatusBadge variantType="yield" value={bond.yield} />
          ) : (
            "—"
          ),
      },
      {
        key: "maturity",
        title: (
          <>
            Дата погашения{" "}
            <span className={styles.sortIcon}>{getSortIcon("maturity")}</span>
          </>
        ),
        onClick: () => handleSort("maturity"),
        render: (bond) => bond.maturity ?? "—",
      },
    ];
  }, [
    currencyRatesByCode,
    selectedCurrency,
    getSortIcon,
    handleSort,
  ]);
}