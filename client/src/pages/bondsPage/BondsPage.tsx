import React, { useCallback, useMemo, useState } from "react";
import styles from "./BondsPage.module.css";
import NotFoundPage from "../errorPages/NotFoundPage";
import BadRequestPage from "../errorPages/BadRequestPage";
import PageStateCard from "../../shared/ui/error-card/PageStateCard";
import { AuthRequiredState } from "../../shared/ui/auth-required/AuthRequiredState";
import { LoadWarningToasts } from "../../shared/ui/load-warning-toasts/LoadWarningToasts";
import { bondExchangeFilterOptions } from "../../entities/bond/model/exchange-filter-options";
import { useAuth } from "../../shared/auth/AuthContext";
import { BondType, BondView } from "../../entities/bond/model/bonds";
import {
  formatBondNumber,
  isBondType,
  mapBondsInfoToViews,
} from "../../entities/bond/model/bond-mappers";
import { useUrlQuery } from "../../shared/lib/routing/useUrlQuery";
import { useTheme } from "../../shared/theme/ThemeContext";
import { useCurrency } from "../../shared/currency/CurrencyContext";
import { useBondsData } from "./hooks/useBondsData";
import { useBondSearch } from "./hooks/useBondSearch";
import { useBondHistory } from "./hooks/useBondHistory";
import { useBondUrlIsin } from "./hooks/useBondUrlIsin";
import { useBondsListControls } from "./hooks/useBondsListControls";
import { useBondTableColumns } from "./hooks/useBondTableColumns";
import { getBondDetailRows } from "./model/bondDetails";
import { BOND_SORT_OPTIONS } from "./model/sortOptions";
import BondsHeader from "./ui/BondsHeader";
import BondsTableSection from "./ui/BondsTableSection";
import BondDetailsModal from "./ui/BondDetailsModal/BondDetailsModal";

const BondsPage = () => {
  const { searchParams, updateParams } = useUrlQuery();
  const { isAdmin, isAuthenticated } = useAuth();
  const { theme } = useTheme();
  const { selectedCurrency, rates: currencyRatesByCode } = useCurrency();
  const {
    bondsInfo,
    loading,
    loadError,
    showSlowWarning,
    setShowSlowWarning,
    showEmptyWarning,
    setShowEmptyWarning,
    fetchBondsInfo,
    refreshAfterImport,
  } = useBondsData();
  const {
    serverBonds,
    isSearching,
    searchError,
    searchBonds,
    resetSearchResults,
    clearServerBonds,
  } = useBondSearch(bondsInfo);

  const chartTextColor = theme === "dark" ? "#ffffff" : "#172033";
  const chartMutedColor = theme === "dark" ? "#a0aabf" : "#5f6b7c";
  const isinFromUrl = searchParams.get("isin");
  const pageFromUrl = (() => {
    const raw = searchParams.get("page");
    const parsed = Number(raw);
    if (!raw || Number.isNaN(parsed) || parsed < 1) return 1;
    return Math.floor(parsed);
  })();

  const bondsData: BondView[] = useMemo(() => {
    if (!bondsInfo) return [];
    return mapBondsInfoToViews(bondsInfo);
  }, [bondsInfo]);

  const typeBonds: BondType[] = useMemo(() => {
    if (!bondsInfo?.typeBondsByFilter) return [];
    return bondsInfo.typeBondsByFilter.filter(isBondType);
  }, [bondsInfo]);

  const [searchType, setSearchType] = useState("");
  const [searchIsin, setSearchIsin] = useState("");

  const {
    selectedBond,
    setSelectedBond,
    notFound,
    setNotFound,
    badRequest,
    setBadRequest,
    isModalOpen,
    setIsModalOpen,
  } = useBondUrlIsin(isinFromUrl, bondsData);

  const list = useBondsListControls({
    bondsData,
    serverBonds,
    searchType,
    searchIsin,
    pageFromUrl,
    searchParams,
    updateParams,
  });

  const bondColumns = useBondTableColumns({
    selectedCurrency,
    currencyRatesByCode,
    getSortIcon: list.getSortIcon,
    handleSort: list.handleSort,
  });

  const history = useBondHistory(selectedBond);

  const formatPrice = useCallback(
    (bond: BondView): string => {
      const fromRate = currencyRatesByCode[bond.currency] ?? 1;
      const toRate = currencyRatesByCode[selectedCurrency] ?? 1;
      return `${formatBondNumber((bond.price * fromRate) / toRate)} ${selectedCurrency}`;
    },
    [selectedCurrency, currencyRatesByCode],
  );

  const selectedBondDetails = useMemo(
    () => getBondDetailRows(selectedBond, formatPrice),
    [selectedBond, formatPrice],
  );

  const handleBondClick = (bond: BondView) => {
    setSelectedBond(bond);
    setNotFound(false);
    setBadRequest(null);
    setIsModalOpen(true);
    updateParams({
      isin: bond.isin,
      ...(list.safePage > 1 ? { page: String(list.safePage) } : {}),
    });
  };

  const handleImport = async () => {
    clearServerBonds();
    await refreshAfterImport();
  };

  if (!isAuthenticated) {
    return (
      <AuthRequiredState
        className={styles.bondsPage}
        message="Войдите, чтобы просматривать облигации."
      />
    );
  }

  if (badRequest)
    return (
      <BadRequestPage
        message={badRequest}
        hint="Проверьте ISIN (12 символов)"
        returnPath="/bonds"
        returnLabel="Вернуться"
      />
    );
  if (notFound)
    return (
      <NotFoundPage
        isin={isinFromUrl || ""}
        returnPath="/bonds"
        returnLabel="Вернуться"
      />
    );
  if (loadError)
    return (
      <div className={styles.bondsPage}>
        <PageStateCard
          icon={loadError.includes("авторизац") ? "🔒" : "⚠️"}
          title={loadError.includes("авторизац") ? "Требуется вход" : "Ошибка"}
          message={loadError}
          retryLabel="Повторить"
          onRetry={() => {
            clearServerBonds();
            return fetchBondsInfo(true);
          }}
        />
      </div>
    );

  const searchAvailableTypes = bondExchangeFilterOptions(typeBonds);

  return (
    <div className={styles.bondsPage}>
      <LoadWarningToasts
        slow={{
          show: showSlowWarning,
          onClose: () => setShowSlowWarning(false),
          title: "⏳ Загрузка занимает много времени",
          body: "Данных слишком много. Загрузка может занять больше минуты.",
        }}
        empty={{
          show: showEmptyWarning,
          onClose: () => setShowEmptyWarning(false),
          title: "📭 Облигаций нет в системе",
          body: "Упс, облигаций нет в системе. Обратитесь в поддержку.",
        }}
      />

      <BondsHeader
        isAdmin={isAdmin}
        isAuthenticated={isAuthenticated}
        bonds={list.sortedBonds}
        onImport={handleImport}
      />

      <BondsTableSection
        bonds={list.sortedBonds}
        pageBonds={list.paginatedBonds}
        columns={bondColumns}
        loading={loading}
        isSearching={isSearching}
        searchType={searchType}
        searchIsin={searchIsin}
        onSearch={(type, isin) => {
          setSearchType(type);
          setSearchIsin(isin);
          void searchBonds(type, isin);
        }}
        onResetSearch={() => {
          setSearchType("");
          setSearchIsin("");
          list.resetSort();
          resetSearchResults();
        }}
        availableTypes={searchAvailableTypes}
        searchError={searchError}
        selectedBond={selectedBond}
        onBondClick={handleBondClick}
        currentPage={list.safePage}
        totalPages={list.totalPages}
        pageSize={list.pageSize}
        onPageChange={list.handlePageChange}
        onPageSizeChange={list.handlePageSizeChange}
        sortValue={list.sortValue}
        sortOptions={BOND_SORT_OPTIONS}
        onSortChange={list.handleToolbarSort}
      />

      <BondDetailsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        bond={selectedBond}
        details={selectedBondDetails}
        history={history.bondHistory}
        historyLoading={history.historyLoading}
        historyError={history.historyError}
        selectedMonth={history.selectedMonth}
        availableMonths={history.availableMonths}
        currentMonthIndex={history.currentMonthIndex}
        selectedCurrency={selectedCurrency}
        currencyRatesByCode={currencyRatesByCode}
        chartTextColor={chartTextColor}
        chartMutedColor={chartMutedColor}
        onPrevMonth={history.handlePrevMonth}
        onNextMonth={history.handleNextMonth}
      />
    </div>
  );
};

export default BondsPage;