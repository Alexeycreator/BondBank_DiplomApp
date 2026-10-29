import React, { useEffect, useMemo, useState } from "react";
import { Toast, ToastContainer } from "react-bootstrap";
import styles from "./BondsPage.module.css";
import NotFoundPage from "../errorPages/NotFoundPage";
import BadRequestPage from "../errorPages/BadRequestPage";
import PageStateCard from "../../shared/ui/error-card/PageStateCard";
import { useAuth } from "../../shared/auth/AuthContext";
import { BondType, BondView } from "../../entities/bond/model/bonds";
import { BondsInfo } from "../../entities/bond/model/bonds-info";
import {
  BOND_TYPE_LABELS,
  formatBondNumber,
  isBondType,
  mapBondsInfoToViews,
} from "../../entities/bond/model/bond-mappers";
import { DataTable, TableColumn } from "../../shared/ui/data-table/DataTable";
import { StatusBadge } from "../../shared/ui/status-badge/StatusBadge";
import { useUrlQuery } from "../../shared/lib/routing/useUrlQuery";
import { useTheme } from "../../shared/theme/ThemeContext";
import { useCurrency } from "../../shared/currency/CurrencyContext";
import { useBondsData } from "./hooks/useBondsData";
import { useBondSearch } from "./hooks/useBondSearch";
import { useBondHistory } from "./hooks/useBondHistory";
import { getBondDetailRows } from "./model/bondDetails";
import { SortDirection, SortField } from "./model/types";
import BondsHeader from "./ui/BondsHeader";
import BondsTableSection from "./ui/BondsTableSection";
import BondDetailsModal from "./ui/BondDetailsModal/BondDetailsModal";

const BondsPage = () => {
  const { searchParams, updateParams } = useUrlQuery();
  const { isAdmin, isAuthenticated, login } = useAuth();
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
  const [selectedBond, setSelectedBond] = useState<BondView | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [badRequest, setBadRequest] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(pageFromUrl);
  const [pageSize, setPageSize] = useState(50);
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const history = useBondHistory(selectedBond);

  useEffect(() => {
    setNotFound(false);
    setBadRequest(null);
    setSelectedBond(null);
    if (!isinFromUrl) return;
    if (isinFromUrl.trim() === "") {
      setBadRequest("ISIN не может быть пустым или состоять из пробелов");
      return;
    }
    if (isinFromUrl.length !== 12) {
      setBadRequest(
        `ISIN должен содержать 12 символов, получено: ${isinFromUrl.length}`,
      );
      return;
    }
    const foundBond = bondsData.find(
      (bond) => bond.isin.toLowerCase() === isinFromUrl.toLowerCase(),
    );
    if (foundBond) {
      setSelectedBond(foundBond);
      setIsModalOpen(true);
    } else {
      setNotFound(true);
    }
  }, [isinFromUrl, bondsData]);

  useEffect(() => {
    setCurrentPage(pageFromUrl);
  }, [pageFromUrl]);

  const displayBonds = useMemo(() => {
    if (searchType || searchIsin) return serverBonds;
    return bondsData;
  }, [serverBonds, bondsData, searchType, searchIsin]);

  const sortedBonds = useMemo(() => {
    if (!sortField || !sortDirection) return displayBonds;
    const direction = sortDirection === "asc" ? 1 : -1;
    return [...displayBonds].sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      if (aVal === null && bVal === null) return 0;
      if (aVal === null) return 1;
      if (bVal === null) return -1;
      if (typeof aVal === "number" && typeof bVal === "number")
        return (aVal - bVal) * direction;
      return String(aVal).localeCompare(String(bVal), "ru") * direction;
    });
  }, [displayBonds, sortField, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sortedBonds.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedBonds = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedBonds.slice(start, start + pageSize);
  }, [sortedBonds, safePage, pageSize]);

  useEffect(() => {
    setCurrentPage(1);
    if (searchParams.has("page")) updateParams({ page: null });
  }, [searchType, searchIsin, updateParams]);

  const handlePageChange = (page: number) => {
    const clamped = Math.min(Math.max(1, page), totalPages);
    if (clamped === safePage) return;
    updateParams({ page: clamped === 1 ? null : String(clamped) });
    setCurrentPage(clamped);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    updateParams({ page: null });
    setCurrentPage(1);
  };

  const handleSort = (field: SortField) => {
    if (sortField !== field) {
      setSortField(field);
      setSortDirection("asc");
      return;
    }
    if (sortDirection === "asc") setSortDirection("desc");
    else if (sortDirection === "desc") {
      setSortField(null);
      setSortDirection(null);
    } else setSortDirection("asc");
  };

  const getSortIcon = (field: SortField): string => {
    if (sortField !== field) return "⇅";
    if (sortDirection === "asc") return "▲";
    if (sortDirection === "desc") return "▼";
    return "⇅";
  };

  const formatPrice = (bond: BondView): string => {
    const fromRate = currencyRatesByCode[bond.currency] ?? 1;
    const toRate = currencyRatesByCode[selectedCurrency] ?? 1;
    return `${formatBondNumber((bond.price * fromRate) / toRate)} ${selectedCurrency}`;
  };

  const selectedBondDetails = useMemo(
    () => getBondDetailRows(selectedBond, formatPrice),
    [selectedBond, selectedCurrency, currencyRatesByCode],
  );

  const handleBondClick = (bond: BondView) => {
    setSelectedBond(bond);
    setNotFound(false);
    setBadRequest(null);
    setIsModalOpen(true);
    updateParams({
      isin: bond.isin,
      ...(safePage > 1 ? { page: String(safePage) } : {}),
    });
  };

  const handleImport = async () => {
    clearServerBonds();
    await refreshAfterImport();
  };

  const bondColumns: TableColumn<BondView>[] = [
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

  if (!isAuthenticated) {
    return (
      <div className={styles.bondsPage}>
        <PageStateCard
          icon="🔒"
          title="Требуется авторизация"
          message="Войдите, чтобы просматривать облигации."
          retryLabel="Войти / Зарегистрироваться"
          onRetry={login}
        />
      </div>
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

  const searchAvailableTypes = typeBonds.map((type) => ({
    value: type,
    label: BOND_TYPE_LABELS[type],
  }));

  return (
    <div className={styles.bondsPage}>
      <ToastContainer
        position="top-end"
        className="p-3"
        style={{ position: "fixed", zIndex: 9999 }}
      >
        <Toast
          show={showSlowWarning}
          onClose={() => setShowSlowWarning(false)}
          bg="warning"
          delay={15000}
          autohide
        >
          <Toast.Header>
            <strong className="me-auto">
              ⏳ Загрузка занимает много времени
            </strong>
          </Toast.Header>
          <Toast.Body className="text-dark">
            Данных слишком много. Загрузка может занять больше минуты.
          </Toast.Body>
        </Toast>
        <Toast
          show={showEmptyWarning}
          onClose={() => setShowEmptyWarning(false)}
          bg="primary"
          delay={15000}
          autohide
        >
          <Toast.Header>
            <strong className="me-auto">📭 Облигаций нет в системе</strong>
          </Toast.Header>
          <Toast.Body className="text-white">
            Упс, облигаций нет в системе. Обратитесь в поддержку.
          </Toast.Body>
        </Toast>
      </ToastContainer>

      <BondsHeader
        isAdmin={isAdmin}
        isAuthenticated={isAuthenticated}
        bonds={sortedBonds}
        onImport={handleImport}
      />

      <BondsTableSection
        bonds={sortedBonds}
        pageBonds={paginatedBonds}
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
          setSortField(null);
          setSortDirection(null);
          resetSearchResults();
        }}
        availableTypes={searchAvailableTypes}
        searchError={searchError}
        selectedBond={selectedBond}
        onBondClick={handleBondClick}
        currentPage={safePage}
        totalPages={totalPages}
        pageSize={pageSize}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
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
