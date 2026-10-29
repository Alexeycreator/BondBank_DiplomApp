import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Spinner, Tab, Tabs, Modal, Button } from "react-bootstrap";
import { useAuth } from "../../../shared/auth/AuthContext";
import { useUrlQuery } from "../../../shared/lib/routing/useUrlQuery";
import { useMyPortfolios } from "../../../entities/portfolio/model/useMyPortfolios";
import { useToast } from "../../../shared/notifications/ToastContext";
import { getBondsInfo } from "../../../entities/bond/api/bondsApi";
import {
  getPortfolioHistory,
  savePortfolio,
  deletePortfolio,
} from "../../../entities/portfolio/api/portfoliosApi";
import { PortfolioHistoryDto } from "../../../entities/portfolio/model/api-types";
import { BondView } from "../../../entities/bond/model/bonds";
import {
  mapBondsInfoToViews,
  formatBondNumber,
} from "../../../entities/bond/model/bond-mappers";
import { PortfolioCharts } from "../../../widgets/portfolio-charts/ui/PortfolioCharts";
import {
  DataTable,
  TableColumn,
} from "../../../shared/ui/data-table/DataTable";
import { StatusBadge } from "../../../shared/ui/status-badge/StatusBadge";
import { ApiRequestError } from "../../../shared/api/client";
import PageStateCard from "../../../shared/ui/error-card/PageStateCard";
import { useCurrency } from "../../../shared/currency/CurrencyContext";
import { CreatePortfolioModal } from "../../../features/portfolio/create/ui/CreatePortfolioModal";
import styles from "./PortfoliosPage.module.css";

interface PortfolioHistoryPoint {
  id: number;
  date: string;
  totalValue: number;
  yield: number;
}

const formatDate = (date: string): string => {
  const parsedDate = new Date(date);
  return Number.isNaN(parsedDate.getTime())
    ? date
    : parsedDate.toLocaleDateString("ru-RU", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });
};

const getErrorMessage = (error: unknown): string =>
  error instanceof ApiRequestError
    ? error.serverMessage || error.message
    : error instanceof Error
      ? error.message
      : "Не удалось загрузить данные";

const TYPE_LABELS: Record<string, string> = {
  lse: "Люблянская биржа",
  wb: "Венская биржа",
  sg: "Швейцарская биржа",
  me: "Московская биржа",
};

const PortfoliosPage = () => {
  const { hasCompleteProfile, isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const { searchParams, updateParams } = useUrlQuery();
  const { showToast } = useToast();
  const { portfolios, isLoading, error, reload } =
    useMyPortfolios(isAuthenticated);
  const { selectedCurrency, rates } = useCurrency();

  const [history, setHistory] = useState<PortfolioHistoryPoint[]>([]);
  const [portfolioBonds, setPortfolioBonds] = useState<BondView[]>([]);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [selectedHistoryDate, setSelectedHistoryDate] = useState<string | null>(
    null,
  );

  const [portfoliosPreview, setPortfoliosPreview] = useState<
    Record<number, { value: number; yield: number; count: number }>
  >({});

  // Состояния для модалки создания
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Состояния для модалки удаления
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [portfolioToDelete, setPortfolioToDelete] = useState<number | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const requestIdRef = useRef(0);

  const selectedPortfolioId = useMemo(() => {
    const id = Number(searchParams.get("portfolioId"));
    return Number.isInteger(id) && id > 0 ? id : null;
  }, [searchParams]);

  const selectedPortfolio =
    portfolios.find((portfolio) => portfolio.id === selectedPortfolioId) ??
    null;

  const formatPrice = useCallback(
    (priceInRub: number): string => {
      if (priceInRub === null || priceInRub === undefined) return "—";
      const rate = rates[selectedCurrency] || 1;
      const converted = priceInRub / rate;
      return `${converted.toLocaleString("ru-RU", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })} ${selectedCurrency}`;
    },
    [rates, selectedCurrency],
  );

  // ==================== ЗАГРУЗКА ПРЕВЬЮ ДЛЯ ВСЕХ КАРТОЧЕК ====================
  useEffect(() => {
    if (portfolios.length === 0) return;

    let isCurrent = true;
    Promise.allSettled(
      portfolios.map(async (p) => {
        const [historyResult, bondsResult] = await Promise.allSettled([
          getPortfolioHistory(p.id),
          getBondsInfo(),
        ]);

        let value = 0;
        let yieldVal = 0;
        let count = 0;

        if (
          historyResult.status === "fulfilled" &&
          historyResult.value.length > 0
        ) {
          const sorted = [...historyResult.value].sort((a, b) =>
            a.dateSavePortfolioUser.localeCompare(b.dateSavePortfolioUser),
          );
          const latest = sorted[sorted.length - 1];
          value = Number(latest.totalValue);
          yieldVal = Number(latest.totalYield);
        }

        if (bondsResult.status === "fulfilled") {
          const bonds = bondsResult.value.bondsByTable.filter(
            (b) => b.bond?.portfoliosId === p.id,
          );
          count = bonds.length;
        }

        return { id: p.id, value, yield: yieldVal, count };
      }),
    ).then((results) => {
      if (!isCurrent) return;
      const preview: Record<
        number,
        { value: number; yield: number; count: number }
      > = {};
      results.forEach((res) => {
        if (res.status === "fulfilled") {
          const { id, value, yield: y, count } = res.value;
          preview[id] = { value, yield: y, count };
        }
      });
      setPortfoliosPreview(preview);
    });

    return () => {
      isCurrent = false;
    };
  }, [portfolios]);

  // ==================== ЗАГРУЗКА ДЕТАЛЕЙ ВЫБРАННОГО ПОРТФЕЛЯ ====================
  const loadPortfolioDetails = useCallback(async (portfolioId: number) => {
    const currentRequestId = ++requestIdRef.current;

    setDetailsLoading(true);
    setDetailsError(null);
    setSelectedHistoryDate(null);
    setHistory([]);
    setPortfolioBonds([]);

    try {
      const [historyResult, bondsResult] = await Promise.allSettled([
        getPortfolioHistory(portfolioId),
        getBondsInfo(),
      ]);

      if (currentRequestId !== requestIdRef.current) return;

      const errors: string[] = [];

      if (historyResult.status === "fulfilled") {
        const historyPoints: PortfolioHistoryPoint[] = historyResult.value
          .map((point: PortfolioHistoryDto) => ({
            id: point.id,
            date: point.dateSavePortfolioUser.slice(0, 10),
            totalValue: Number(point.totalValue),
            yield: Number(point.totalYield),
          }))
          .sort((a, b) => a.date.localeCompare(b.date));
        setHistory(historyPoints);
        setSelectedHistoryDate(historyPoints.at(-1)?.date ?? null);
      } else {
        errors.push(`История: ${getErrorMessage(historyResult.reason)}`);
      }

      if (bondsResult.status === "fulfilled") {
        setPortfolioBonds(
          mapBondsInfoToViews({
            ...bondsResult.value,
            bondsByTable: bondsResult.value.bondsByTable.filter(
              (bond) => bond.bond?.portfoliosId === portfolioId,
            ),
          }),
        );
      } else {
        errors.push(`Состав: ${getErrorMessage(bondsResult.reason)}`);
      }

      if (errors.length > 0) setDetailsError(errors.join(" · "));
    } catch (requestError: unknown) {
      if (currentRequestId !== requestIdRef.current) return;
      setDetailsError(getErrorMessage(requestError));
    } finally {
      if (currentRequestId === requestIdRef.current) {
        setDetailsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!selectedPortfolio) {
      setHistory([]);
      setPortfolioBonds([]);
      setDetailsError(null);
      setDetailsLoading(false);
      setSelectedHistoryDate(null);
      return;
    }

    void loadPortfolioDetails(selectedPortfolio.id);
  }, [selectedPortfolio?.id, loadPortfolioDetails]);

  const handleRetryDetails = async () => {
    if (!selectedPortfolio) return;
    try {
      await loadPortfolioDetails(selectedPortfolio.id);
    } catch (err: any) {
      showToast(
        "Ошибка",
        err.message || "Не удалось загрузить детали портфеля",
        "danger",
      );
    }
  };

  const handleRetryPortfolios = () => {
    try {
      reload();
      showToast("Обновление", "Загрузка портфелей запущена…", "info");
    } catch (err: any) {
      showToast(
        "Ошибка",
        err.message || "Не удалось загрузить портфели",
        "danger",
      );
    }
  };

  // Обработчик создания портфеля
  const handleCreatePortfolio = async (data: {
    name: string;
    description: string;
    type: any;
  }) => {
    setIsCreating(true);
    try {
      await savePortfolio(null, {
        name: data.name,
        description: data.description,
        type: data.type,
      });
      showToast("Успех", "Портфель успешно создан", "success");
      setIsCreateModalOpen(false);
      reload();
    } catch (err: any) {
      showToast(
        "Ошибка",
        err.message || "Не удалось создать портфель",
        "danger",
      );
      throw err;
    } finally {
      setIsCreating(false);
    }
  };

  // Обработчик удаления портфеля
  const openDeleteModal = (e: React.MouseEvent, portfolioId: number) => {
    e.stopPropagation(); // Предотвращаем открытие деталей при клике на корзину
    setPortfolioToDelete(portfolioId);
    setIsDeleteModalOpen(true);
  };

  const handleDeletePortfolio = async () => {
    if (!portfolioToDelete) return;
    setIsDeleting(true);
    try {
      await deletePortfolio(portfolioToDelete);
      showToast("Успех", "Портфель удалён", "success");
      setIsDeleteModalOpen(false);
      setPortfolioToDelete(null);

      // Если удалён текущий открытый портфель, закрываем его
      if (selectedPortfolioId === portfolioToDelete) {
        updateParams({ portfolioId: null });
      }

      reload(); // Обновляем список
    } catch (err: any) {
      showToast(
        "Ошибка",
        err.message || "Не удалось удалить портфель",
        "danger",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const selectedHistory =
    history.find((point) => point.date === selectedHistoryDate) ??
    history.at(-1) ??
    null;

  const portfolioHistory = useMemo(
    () =>
      history.map((point) => ({
        date: point.date,
        totalValue: point.totalValue,
        yield: point.yield,
      })),
    [history],
  );

  const bondColumns: TableColumn<BondView>[] = [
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
      render: (bond) => formatDate(bond.updatedAt),
    },
  ];

  if (!isAuthenticated) {
    return (
      <div className={styles.portfoliosPage}>
        <PageStateCard
          icon="🔒"
          title="Требуется авторизация"
          message="Войдите, чтобы просматривать свои портфели."
          retryLabel="Войти / Зарегистрироваться"
          onRetry={login}
        />
      </div>
    );
  }

  if (!hasCompleteProfile) {
    return (
      <div className={styles.portfoliosPage}>
        <PageStateCard
          icon="⚠️"
          title="Профиль не заполнен"
          message="Для доступа к портфелям необходимо заполнить профиль."
          retryLabel="Перейти в профиль"
          onRetry={() => navigate("/profile")}
        />
      </div>
    );
  }

  return (
    <div className={styles.portfoliosPage}>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>🏦 Портфели</h1>
        </div>
        <button
          className={styles.createPortfolioButton}
          onClick={() => setIsCreateModalOpen(true)}
          disabled={isCreating}
        >
          {isCreating ? "Создание..." : "+ Создать портфель"}
        </button>
      </div>

      {isLoading ? (
        <div className={styles.portfolioLoading}>
          <Spinner animation="border" variant="info" role="status" />
        </div>
      ) : error ? (
        <PageStateCard
          icon={error.includes("авторизац") ? "🔒" : "⚠️"}
          title={error.includes("авторизац") ? "Требуется вход" : "Ошибка"}
          message={error}
          retryLabel="Повторить"
          onRetry={handleRetryPortfolios}
          minHeight="40vh"
        />
      ) : portfolios.length === 0 ? (
        <PageStateCard
          icon="📭"
          title="Портфелей пока нет"
          message="Сервер не вернул портфели для этого пользователя."
          retryLabel="Обновить"
          onRetry={handleRetryPortfolios}
          minHeight="40vh"
        />
      ) : (
        <section className={styles.portfoliosSection}>
          <div className={styles.portfolioGrid}>
            {portfolios.map((portfolio) => {
              const preview = portfoliosPreview[portfolio.id] || {
                value: 0,
                yield: 0,
                count: 0,
              };
              const isSelected = selectedPortfolioId === portfolio.id;

              return (
                <article
                  key={portfolio.id}
                  className={`${styles.portfolioItem} ${
                    isSelected ? styles.portfolioItemSelected : ""
                  }`}
                  onClick={() =>
                    updateParams({ portfolioId: String(portfolio.id) })
                  }
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      updateParams({ portfolioId: String(portfolio.id) });
                    }
                  }}
                >
                  <div className={styles.portfolioCardHeader}>
                    <h3>{portfolio.name}</h3>
                    <div className={styles.portfolioCardActions}>
                      <span className={styles.portfolioType}>
                        {portfolio.type
                          ? TYPE_LABELS[portfolio.type] || portfolio.type
                          : "Не указан"}
                      </span>
                      <button
                        className={styles.deleteIconButton}
                        onClick={(e) => openDeleteModal(e, portfolio.id)}
                        title="Удалить портфель"
                        aria-label="Удалить портфель"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                  <div className={styles.portfolioCardStats}>
                    <div>
                      <span>Стоимость</span>
                      <strong>{formatPrice(preview.value)}</strong>
                    </div>
                    <div>
                      <span>Доходность</span>
                      <div className={styles.portfolioYieldBadge}>
                        <StatusBadge
                          variantType="yield"
                          value={preview.yield}
                        />
                      </div>
                    </div>
                    <div>
                      <span>Облигаций</span>
                      <strong>{preview.count}</strong>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {selectedPortfolio && (
        <section className={styles.portfolioDetails}>
          <div className={styles.portfolioDetailsHeader}>
            <div>
              <h2 className={styles.sectionTitle}>{selectedPortfolio.name}</h2>
            </div>
            <div className={styles.detailsActions}>
              <button
                className={styles.deleteButton}
                onClick={() => {
                  setPortfolioToDelete(selectedPortfolio.id);
                  setIsDeleteModalOpen(true);
                }}
              >
                Удалить портфель
              </button>
              <button
                className={styles.metadataButton}
                onClick={() => updateParams({ portfolioId: null })}
              >
                Закрыть
              </button>
            </div>
          </div>

          {detailsLoading ? (
            <div className={styles.portfolioLoading}>
              <Spinner animation="border" variant="info" role="status" />
            </div>
          ) : detailsError ? (
            <PageStateCard
              icon="⚠️"
              title="Не удалось загрузить детали"
              message={detailsError}
              retryLabel="Повторить"
              onRetry={handleRetryDetails}
              minHeight="30vh"
            />
          ) : (
            <Tabs
              defaultActiveKey="overview"
              id="portfolio-tabs"
              className="custom-tabs mb-4"
              fill
            >
              <Tab eventKey="overview" title="📊 Обзор">
                <div className="pt-3">
                  <div className={styles.portfolioStats}>
                    <div className={styles.portfolioStat}>
                      <span>Стоимость на выбранную дату</span>
                      <strong>
                        {formatPrice(selectedHistory?.totalValue ?? 0)}
                      </strong>
                    </div>
                    <div className={styles.portfolioStat}>
                      <span>Доходность</span>
                      <strong>
                        {selectedHistory
                          ? `${selectedHistory.yield.toFixed(2)}%`
                          : "—"}
                      </strong>
                    </div>
                    <div className={styles.portfolioStat}>
                      <span>Дата значения</span>
                      <strong>
                        {selectedHistory
                          ? formatDate(selectedHistory.date)
                          : "—"}
                      </strong>
                    </div>
                    <div className={styles.portfolioStat}>
                      <span>Облигаций в портфеле</span>
                      <strong>{portfolioBonds.length}</strong>
                    </div>
                  </div>

                  {history.length > 0 ? (
                    <div className={styles.portfolioChart}>
                      <PortfolioCharts
                        selectedPortfolio={selectedPortfolio}
                        portfolioHistory={{
                          [selectedPortfolio.id]: portfolioHistory,
                        }}
                        selectedDate={selectedHistoryDate ?? ""}
                        isHistoricalView={false}
                        onDateChange={setSelectedHistoryDate}
                        getTypeDistribution={() =>
                          portfolioBonds.reduce<Record<string, number>>(
                            (distribution, bond) => {
                              distribution[bond.type] =
                                (distribution[bond.type] ?? 0) + 1;
                              return distribution;
                            },
                            {},
                          )
                        }
                      />
                    </div>
                  ) : (
                    <div className={styles.warningCard}>
                      <p className={styles.warningText}>
                        Нет данных для построения графиков.
                      </p>
                    </div>
                  )}
                </div>
              </Tab>

              <Tab eventKey="history" title="📈 История портфеля">
                <div className="pt-3">
                  {history.length > 0 ? (
                    <div className={styles.historyTable}>
                      <DataTable
                        data={history}
                        columns={[
                          {
                            key: "date",
                            title: "Дата",
                            render: (point) => formatDate(point.date),
                          },
                          {
                            key: "totalValue",
                            title: "Стоимость",
                            render: (point) => formatPrice(point.totalValue),
                          },
                          {
                            key: "yield",
                            title: "Доходность",
                            render: (point) => `${point.yield.toFixed(2)}%`,
                          },
                        ]}
                        keyExtractor={(point) => point.id}
                        onRowClick={(point) =>
                          setSelectedHistoryDate(point.date)
                        }
                        rowClassName={(point) =>
                          point.date === selectedHistoryDate
                            ? styles.selectedHistoryRow
                            : ""
                        }
                        emptyMessage="История портфеля пока не содержит записей."
                      />
                    </div>
                  ) : (
                    <div className={styles.warningCard}>
                      <p className={styles.warningText}>
                        В таблице истории пока нет записей для этого портфеля.
                      </p>
                    </div>
                  )}
                </div>
              </Tab>

              <Tab eventKey="bonds" title="📋 Состав портфеля">
                <div className="pt-3">
                  <DataTable
                    data={portfolioBonds}
                    columns={bondColumns}
                    keyExtractor={(bond) => bond.id}
                    emptyMessage="В текущем составе портфеля нет облигаций."
                  />
                </div>
              </Tab>
            </Tabs>
          )}
        </section>
      )}

      {/* Модалка создания портфеля */}
      <CreatePortfolioModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreate={handleCreatePortfolio}
        existingNames={portfolios.map((p) => p.name)}
      />

      {/* Модалка подтверждения удаления */}
      <Modal
        show={isDeleteModalOpen}
        onHide={() => setIsDeleteModalOpen(false)}
        centered
        contentClassName={styles.deleteModalContent}
      >
        <Modal.Header closeButton closeVariant="white">
          <Modal.Title>Удаление портфеля</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Вы уверены, что хотите удалить портфель? Это действие нельзя отменить.
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="outline-secondary"
            onClick={() => setIsDeleteModalOpen(false)}
            disabled={isDeleting}
          >
            Отмена
          </Button>
          <Button
            variant="danger"
            onClick={handleDeletePortfolio}
            disabled={isDeleting}
          >
            {isDeleting ? "Удаление..." : "Удалить"}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default PortfoliosPage;
