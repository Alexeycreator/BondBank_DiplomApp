import { useMemo } from "react";
import { BondView } from "../../../entities/bond/model/bonds";
import { formatBondNumber } from "../../../entities/bond/model/bond-mappers";
import { TableColumn } from "../../../shared/ui/data-table/DataTable";
import { StatusBadge } from "../../../shared/ui/status-badge/StatusBadge";
import { formatPortfolioDate } from "../model/portfolioFormat";
import styles from "../ui/PortfoliosPage.module.css";

export function usePortfolioBondColumns(
  selectedCurrency: string,
  rates: Record<string, number>,
): TableColumn<BondView>[] {
  return useMemo(
    () => [
      { key: "name", title: "Облигация", render: (bond) => bond.name },
      {
        key: "isin",
        title: "ISIN",
        render: (bond) => (
          <span className={styles.portfolioIsin}>{bond.isin}</span>
        ),
      },
      {
        key: "type",
        title: "Тип",
        render: (bond) => <StatusBadge variantType="type" value={bond.type} />,
      },
      {
        key: "price",
        title: "Цена",
        render: (bond) => {
          const fromRate = rates[bond.currency || "RUB"] || 1;
          const toRate = rates[selectedCurrency] || 1;
          const converted = (bond.price * fromRate) / toRate;
          return `${formatBondNumber(converted)} ${selectedCurrency}`;
        },
      },
      {
        key: "yield",
        title: "Доходность",
        render: (bond) =>
          bond.yield === null ? (
            "—"
          ) : (
            <StatusBadge variantType="yield" value={bond.yield} />
          ),
      },
      {
        key: "updatedAt",
        title: "Обновлено",
        render: (bond) => formatPortfolioDate(bond.updatedAt),
      },
    ],
    [rates, selectedCurrency],
  );
}