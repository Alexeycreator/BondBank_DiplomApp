import React, { useMemo, useState, useEffect } from "react";
import { Button } from "react-bootstrap";
import { ActiveElement, ChartEvent, TooltipItem } from "chart.js";
import styles from "./PortfolioCharts.module.css";
import { LineChart } from "../../../shared/ui/charts/LineChart";
import { DoughnutChart } from "../../../shared/ui/charts/DoughnutChart";
import {
  Portfolio,
  PortfolioHistory,
} from "../../../entities/portfolio/model/types";
import { useTheme } from "../../../shared/theme/ThemeContext";

interface PortfolioChartsProps {
  selectedPortfolio: Pick<Portfolio, "id">;
  portfolioHistory: Record<number, PortfolioHistory[]>;
  selectedDate: string;
  isHistoricalView: boolean;
  onDateChange: (date: string) => void;
  getTypeDistribution: () => Record<string, number>;
}

const TYPE_LABELS: Record<string, string> = {
  lse: "Люблянская биржа",
  wb: "Венская биржа",
  sg: "Швейцарская биржа",
  me: "Московская биржа",
};

const getMonthKey = (dateStr: string) => dateStr.slice(0, 7);

const formatMonthLabel = (monthKey: string) => {
  const [year, month] = monthKey.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString("ru-RU", { month: "long", year: "numeric" });
};

export const PortfolioCharts: React.FC<PortfolioChartsProps> = ({
  selectedPortfolio,
  portfolioHistory,
  selectedDate,
  isHistoricalView,
  onDateChange,
  getTypeDistribution,
}) => {
  const { theme } = useTheme();
  const chartTextColor = theme === "dark" ? "#ffffff" : "#172033";
  const chartMutedColor = theme === "dark" ? "#a0aabf" : "#5f6b7c";
  const history = portfolioHistory[selectedPortfolio.id] || [];

  // Стейт для выбранного месяца
  const [selectedMonth, setSelectedMonth] = useState<string>("");

  // При смене портфеля сбрасываем на последний доступный месяц
  useEffect(() => {
    if (history.length > 0) {
      // Берем последний месяц, который есть в истории
      const latestDate = history.reduce(
        (max, h) => (h.date > max ? h.date : max),
        history[0].date,
      );
      setSelectedMonth(getMonthKey(latestDate));
    }
  }, [history, selectedPortfolio.id]);

  // Список доступных месяцев (отсортированный)
  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    for (const h of history) months.add(getMonthKey(h.date));
    return Array.from(months).sort();
  }, [history]);

  // Индекс текущего месяца
  const currentMonthIndex = availableMonths.indexOf(selectedMonth);

  const handlePrevMonth = () => {
    if (currentMonthIndex > 0)
      setSelectedMonth(availableMonths[currentMonthIndex - 1]);
  };
  const handleNextMonth = () => {
    if (currentMonthIndex < availableMonths.length - 1)
      setSelectedMonth(availableMonths[currentMonthIndex + 1]);
  };

  // Фильтруем историю по выбранному месяцу
  const filteredHistory = useMemo(() => {
    return history.filter((h) => getMonthKey(h.date) === selectedMonth);
  }, [history, selectedMonth]);

  // Данные для графика стоимости
  const valueLabels = filteredHistory.map((h) => {
    const date = new Date(h.date);
    return `${date.getDate()}.${date.getMonth() + 1}`;
  });

  const valueDatasets = [
    {
      label: "Стоимость портфеля",
      data: filteredHistory.map((h) => h.totalValue),
      borderColor: isHistoricalView ? "#ff9800" : "#2ecc71",
      backgroundColor: isHistoricalView
        ? "rgba(255, 152, 0, 0.1)"
        : "rgba(46, 204, 113, 0.1)",
      fill: true,
      tension: 0.3,
      pointBackgroundColor: filteredHistory.map((h) =>
        h.date === selectedDate
          ? "#e74c3c"
          : isHistoricalView
            ? "#ff9800"
            : "#2ecc71",
      ),
      pointRadius: filteredHistory.map((h) =>
        h.date === selectedDate ? 8 : 4,
      ),
      pointHoverRadius: 10,
    },
  ];

  // Данные для графика доходности
  const yieldDatasets = [
    {
      label: "Доходность портфеля (%)",
      data: filteredHistory.map((h) => Number(h.yield.toFixed(2))),
      borderColor: "#4fc3f7",
      backgroundColor: "rgba(79, 195, 247, 0.1)",
      fill: true,
      tension: 0.3,
    },
  ];

  const distribution = getTypeDistribution();

  return (
    <div className={styles.chartsLayout}>
      <div className={styles.chartsLeft}>
        {/* Блок с кнопками переключения месяцев */}
        <div className={styles.monthControls}>
          <Button
            variant="outline-info"
            size="sm"
            onClick={handlePrevMonth}
            disabled={currentMonthIndex <= 0}
          >
            ◀ Предыдущий
          </Button>
          <span className={styles.monthLabel} style={{ color: chartTextColor }}>
            {formatMonthLabel(selectedMonth)}
          </span>
          <Button
            variant="outline-info"
            size="sm"
            onClick={handleNextMonth}
            disabled={
              currentMonthIndex >= availableMonths.length - 1 ||
              availableMonths.length === 0
            }
          >
            Следующий ▶
          </Button>
        </div>

        <div className={styles.chartCard}>
          <p className={styles.chartHint}>
            💡 Нажмите на точку, чтобы переключиться на дату
          </p>
          <LineChart
            labels={valueLabels}
            datasets={valueDatasets}
            options={{
              plugins: {
                legend: { labels: { color: chartMutedColor } },
                tooltip: {
                  callbacks: {
                    label: (context: TooltipItem<"line">) =>
                      `Стоимость: ${Number(context.raw).toLocaleString("ru-RU")} ₽`,
                  },
                },
              },
              onClick: (_event: ChartEvent, elements: ActiveElement[]) => {
                if (elements.length > 0) {
                  const index = elements[0].index;
                  if (filteredHistory[index])
                    onDateChange(filteredHistory[index].date);
                }
              },
              scales: {
                x: { ticks: { color: chartMutedColor } },
                y: {
                  ticks: {
                    color: chartMutedColor,
                    callback: (value: string | number) =>
                      `${Number(value).toLocaleString("ru-RU")} ₽`,
                  },
                },
              },
            }}
          />
        </div>
        <div className={styles.chartCard}>
          <LineChart
            labels={valueLabels}
            datasets={yieldDatasets}
            options={{
              plugins: {
                legend: { labels: { color: chartMutedColor } },
              },
              scales: {
                x: { ticks: { color: chartMutedColor } },
                y: {
                  ticks: {
                    color: chartMutedColor,
                    callback: (value: string | number) => `${value}%`,
                  },
                },
              },
            }}
          />
        </div>
      </div>
      <div className={styles.chartsRight}>
        <div className={styles.chartCard}>
          <DoughnutChart
            data={distribution}
            labelsMap={TYPE_LABELS}
            textColor={chartTextColor}
            legendColor={chartMutedColor}
          />
        </div>
      </div>
    </div>
  );
};
