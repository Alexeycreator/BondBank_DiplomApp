import { FilterListPanel, FilterPopover } from "../filter-popover";
import { useCurrency } from "../../currency/CurrencyContext";
import styles from "./CurrencySelector.module.css";

export const CurrencySelector = () => {
  const { selectedCurrency, setSelectedCurrency, availableCurrencies } =
    useCurrency();

  const items = availableCurrencies.map((curr) => ({
    value: curr,
    label: curr,
  }));

  return (
    <div className={styles.wrap}>
      <FilterPopover
        label="Валюта отображения"
        summary={`💱 ${selectedCurrency}`}
        alignEnd
      >
        <FilterListPanel
          items={items}
          value={selectedCurrency}
          onSelect={setSelectedCurrency}
        />
      </FilterPopover>
    </div>
  );
};