import { useMemo, useState } from "react";
import { Button, Modal } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import styles from "./ForecastsPage.module.css";
import { ForecastCard } from "./ui/ForecastCard";
import ForecastChart from "./ui/ForecastChart";
import { SearchFilters } from "../../shared/ui/search-filters/SearchFilters";
import { ForecastItem } from "./model/types";
import { useForecasts } from "./model/useForecasts";
import PageStateCard from "../../shared/ui/error-card/PageStateCard";
import { useToast } from "../../shared/notifications/ToastContext";
import { useCurrency } from "../../shared/currency/CurrencyContext";
import { useAuth } from "../../shared/auth/AuthContext";
import { AuthRequiredState } from "../../shared/ui/auth-required/AuthRequiredState";
import { matchesExchangeAndIsin } from "../../shared/lib/filters/matchesExchangeAndIsin";

const ForecastsPage = () => {
  const [searchType, setSearchType] = useState("");
  const [searchIsin, setSearchIsin] = useState("");
  const [selectedForecast, setSelectedForecast] = useState<ForecastItem | null>(
    null,
  );

  const { selectedCurrency, rates } = useCurrency();
  const { isAuthenticated } = useAuth();

  const navigate = useNavigate();
  const { showToast } = useToast();
  const { forecasts, isLoading, error, reload } = useForecasts();

  const handleRetry = async () => {
    try {
      await reload(true);
    } catch (err: any) {
      showToast(
        "Ошибка",
        err.message || "Не удалось загрузить прогнозы",
        "danger",
      );
    }
  };

  const filteredForecasts = useMemo(
    () =>
      forecasts.filter((forecast) =>
        matchesExchangeAndIsin(forecast, searchType, searchIsin),
      ),
    [forecasts, searchType, searchIsin],
  );

  if (!isAuthenticated) {
    return (
      <AuthRequiredState
        className={styles.forecastsPage}
        message="Войдите, чтобы просматривать прогнозы."
      />
    );
  }

  if (error && !isLoading) {
    return (
      <div className={styles.forecastsPage}>
        <PageStateCard
          icon={error.includes("авторизац") ? "🔒" : "⚠️"}
          title={error.includes("авторизац") ? "Требуется вход" : "Ошибка"}
          message={error}
          retryLabel="Повторить"
          onRetry={handleRetry}
        />
      </div>
    );
  }

  return (
    <div className={styles.forecastsPage}>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>📊 Прогнозы</h1>
          <p className={styles.pageDescription}>
            Прогнозы цен облигаций на основе алгоритмов машинного обучения (SSA)
          </p>
        </div>
      </div>

      <SearchFilters
        searchType={searchType}
        searchIsin={searchIsin}
        onSearch={(type, isin) => {
          setSearchType(type);
          setSearchIsin(isin);
        }}
        onReset={() => {
          setSearchType("");
          setSearchIsin("");
        }}
      />

      <Modal
        show={selectedForecast !== null}
        onHide={() => setSelectedForecast(null)}
        centered
        size="xl"
        scrollable
        contentClassName={styles.forecastModal}
      >
        {selectedForecast && (
          <>
            <Modal.Header closeButton>
              <Modal.Title>
                Прогноз: {selectedForecast.name} ({selectedForecast.isin})
              </Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <ForecastChart
                forecast={selectedForecast}
                currency={selectedCurrency}
                rates={rates}
              />
            </Modal.Body>
            <Modal.Footer>
              <Button
                variant="outline-secondary"
                onClick={() => setSelectedForecast(null)}
              >
                Закрыть
              </Button>
              <Button
                variant="info"
                onClick={() =>
                  navigate(
                    `/bonds?isin=${encodeURIComponent(selectedForecast.isin)}`,
                  )
                }
              >
                Перейти к облигации
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>

      <div className={styles.forecastGrid}>
        {isLoading ? (
          <div className={styles.noData}>Загрузка прогнозов…</div>
        ) : filteredForecasts.length > 0 ? (
          filteredForecasts.map((forecast) => (
            <ForecastCard
              key={forecast.isin}
              forecast={forecast}
              currency={selectedCurrency}
              rates={rates}
              onClick={setSelectedForecast}
            />
          ))
        ) : (
          <div className={styles.noData}>
            <p>Прогнозы не найдены</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForecastsPage;
