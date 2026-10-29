import { useMemo } from "react";
import { Button } from "react-bootstrap";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
} from "chart.js";
import { BondHistoryModel } from "../../../../entities/bond/model/bond-history";
import { BondView } from "../../../../entities/bond/model/bonds";
import { formatBondNumber } from "../../../../entities/bond/model/bond-mappers";
import { LineChart } from "../../../../shared/ui/charts/LineChart";
import { formatMonthLabel, getMonthKey } from "../../model/dateFormat";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  ChartTooltip,
  Legend,
);

interface BondHistoryChartProps {
  bond: BondView;
  history: BondHistoryModel[];
  loading: boolean;
  error: string | null;
  selectedMonth: string;
  availableMonths: string[];
  currentMonthIndex: number;
  selectedCurrency: string;
  currencyRatesByCode: Record<string, number>;
  chartTextColor: string;
  chartMutedColor: string;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

const BondHistoryChart = ({
  bond,
  history,
  loading,
  error,
  selectedMonth,
  availableMonths,
  currentMonthIndex,
  selectedCurrency,
  currencyRatesByCode,
  chartTextColor,
  chartMutedColor,
  onPrevMonth,
  onNextMonth,
}: BondHistoryChartProps) => {
  const convertToSelected = (price: number) => {
    const fromRate = currencyRatesByCode[bond.currency] ?? 1;
    const toRate = currencyRatesByCode[selectedCurrency] ?? 1;
    return (price * fromRate) / toRate;
  };

  const chartData = useMemo(() => {
    const emptyDataset = {
      label: `Цена облигации (${selectedCurrency})`,
      data: [] as number[],
      borderColor: "#4fc3f7",
      backgroundColor: "rgba(79, 195, 247, 0.1)",
      fill: true,
      tension: 0.3,
      pointBackgroundColor: "#4fc3f7",
      pointRadius: 6,
      pointHoverRadius: 8,
    };
    const monthHistory = history
      .filter((item) => item.isin === bond.isin)
      .filter((item) => Number.isFinite(Number(item.bondPrice)))
      .filter((item) => getMonthKey(item.recordedDate) === selectedMonth)
      .sort((a, b) => a.recordedDate.localeCompare(b.recordedDate));

    if (monthHistory.length === 0)
      return { labels: [], datasets: [emptyDataset] };

    return {
      labels: monthHistory.map((item) => item.recordedDate),
      datasets: [
        {
          ...emptyDataset,
          data: monthHistory.map((item) =>
            convertToSelected(Number(item.bondPrice)),
          ),
        },
      ],
    };
  }, [bond, history, selectedCurrency, currencyRatesByCode, selectedMonth]);

  const chartOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        title: {
          display: true,
          text: `Динамика цены: ${bond.name} (${formatMonthLabel(selectedMonth)})`,
          font: { size: 16 },
          color: chartTextColor,
        },
      },
      scales: {
        x: {
          grid: { color: "rgba(127, 140, 160, 0.18)" },
          ticks: { color: chartMutedColor },
        },
        y: {
          grid: { color: "rgba(127, 140, 160, 0.18)" },
          ticks: {
            color: chartMutedColor,
            callback: (value: string | number) =>
              `${formatBondNumber(Number(value))} ${selectedCurrency}`,
          },
        },
      },
    }),
    [bond, selectedCurrency, chartTextColor, chartMutedColor, selectedMonth],
  );

  return (
    <div style={{ position: "relative", marginTop: "16px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "16px",
        }}
      >
        <Button
          variant="outline-info"
          size="sm"
          onClick={onPrevMonth}
          disabled={currentMonthIndex <= 0}
        >
          ◀ Предыдущий
        </Button>
        <span style={{ color: chartTextColor, fontWeight: "bold" }}>
          {formatMonthLabel(selectedMonth)}
        </span>
        <Button
          variant="outline-info"
          size="sm"
          onClick={onNextMonth}
          disabled={
            currentMonthIndex >= availableMonths.length - 1 ||
            availableMonths.length === 0
          }
        >
          Следующий ▶
        </Button>
      </div>

      <div style={{ height: "400px" }}>
        {loading ? (
          <p>Загружаем историю облигации...</p>
        ) : error ? (
          <p role="alert">{error}</p>
        ) : chartData.labels.length === 0 ? (
          <p>
            За выбранный месяц ({formatMonthLabel(selectedMonth)}) данных нет.
          </p>
        ) : (
          <LineChart
            labels={chartData.labels}
            datasets={chartData.datasets}
            options={chartOptions}
          />
        )}
      </div>
    </div>
  );
};

export default BondHistoryChart;
