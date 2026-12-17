import React, { useEffect, useState, useRef } from "react";
import {
  bondExchangeFilterOptions,
  ExchangeFilterOption,
} from "../../../entities/bond/model/exchange-filter-options";
import {
  FilterListPanel,
  FilterPopover,
  FilterRadioPanel,
  FiltersCard,
  FilterToolbar,
} from "../filter-popover";
import popoverStyles from "../filter-popover/FilterPopover.module.css";
import { FloatingField } from "../floating-field";
import styles from "./SearchFilters.module.css";

const ISIN_DEBOUNCE_MS = 450;

interface SearchFiltersProps {
  searchType: string;
  searchIsin: string;
  onSearch: (type: string, isin: string) => void;
  onReset: () => void;
  availableTypes?: ExchangeFilterOption[];
  serverError?: string | null;
  sortValue?: string;
  sortOptions?: { value: string; label: string }[];
  onSortChange?: (value: string) => void;
}

export const SearchFilters: React.FC<SearchFiltersProps> = ({
  searchType: initialType,
  searchIsin: initialIsin,
  onSearch,
  onReset,
  availableTypes,
  serverError,
  sortValue = "",
  sortOptions,
  onSortChange,
}) => {
  const exchangeOptions = availableTypes ?? bondExchangeFilterOptions();
  const [type, setType] = useState(initialType);
  const [isin, setIsin] = useState(initialIsin);
  const [isShaking, setIsShaking] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setType(initialType);
  }, [initialType]);

  useEffect(() => {
    setIsin(initialIsin);
  }, [initialIsin]);

  useEffect(() => {
    if (serverError) {
      setIsShaking(true);
      const timeout = setTimeout(() => setIsShaking(false), 500);
      return () => clearTimeout(timeout);
    }
  }, [serverError]);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    if (isin !== initialIsin) {
      timerRef.current = setTimeout(() => {
        onSearch(type, isin);
      }, ISIN_DEBOUNCE_MS);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isin, initialIsin, type, onSearch]);

  const handleTypeSelect = (newType: string) => {
    setType(newType);
    if (timerRef.current) clearTimeout(timerRef.current);
    onSearch(newType, isin);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      if (timerRef.current) clearTimeout(timerRef.current);
      onSearch(type, isin);
    }
  };

  const typeLabel =
    exchangeOptions.find((t) => t.value === type)?.label ?? "Все биржи";

  const sortLabel =
    sortOptions?.find((o) => o.value === sortValue)?.label ?? "Сортировать";

  const listItems = [{ value: "", label: "Все биржи" }, ...exchangeOptions];

  return (
    <FiltersCard>
      <FilterToolbar>
        <FilterPopover
          label="Биржа"
          summary={type ? typeLabel : "Биржа: все"}
          summaryMuted={!type}
        >
          <FilterListPanel
            items={listItems}
            value={type}
            onSelect={handleTypeSelect}
          />
        </FilterPopover>

        {sortOptions && onSortChange && (
          <FilterPopover
            label="Сортировать"
            summary={sortValue ? sortLabel : "Сортировать"}
            summaryMuted={!sortValue}
            alignEnd
          >
            <FilterRadioPanel
              name="bondbank-sort"
              value={sortValue}
              options={sortOptions}
              onChange={onSortChange}
            />
          </FilterPopover>
        )}

        <div
          className={`${styles.isinField} ${isShaking ? popoverStyles.shake : ""}`}
        >
          <FloatingField
            id="bond-search-isin"
            className={styles.isinFloating}
            label="Поиск по ISIN"
            type="search"
            value={isin}
            onChange={(e) => setIsin(e.target.value)}
            onKeyDown={handleKeyDown}
            error={serverError ?? undefined}
            autoComplete="off"
          />
        </div>

        <button
          type="button"
          className={popoverStyles.resetButton}
          onClick={() => {
            setType("");
            setIsin("");
            if (timerRef.current) clearTimeout(timerRef.current);
            onSortChange?.("");
            onReset();
          }}
        >
          Сбросить
        </button>
      </FilterToolbar>

    </FiltersCard>
  );
};