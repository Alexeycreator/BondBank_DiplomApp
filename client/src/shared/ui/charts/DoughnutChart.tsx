import React, { useMemo, useEffect, useRef } from "react";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ChartOptions, TooltipItem } from "chart.js";
import "../charts/chartSetup";

interface DoughnutChartProps {
  data: Record<string, number>;
  labelsMap?: Record<string, string>;
  colors?: string[];
  textColor: string;
  legendColor: string;
}

const DEFAULT_COLORS = [
  "#4fc3f7",
  "#ff9800",
  "#4caf50",
  "#e91e63",
  "#9c27b0",
  "#ffeb3b",
];

export const DoughnutChart: React.FC<DoughnutChartProps> = ({
  data,
  labelsMap = {},
  colors = DEFAULT_COLORS,
  textColor,
  legendColor,
}) => {
  const chartRef = useRef<ChartJS<"doughnut"> | null>(null);

  const total = useMemo(
    () => Object.values(data).reduce((sum, val) => sum + val, 0),
    [data],
  );

  const keys = Object.keys(data);

  const chartData = useMemo(() => {
    return {
      labels: keys.map((key) => labelsMap[key] || key.toUpperCase()),
      datasets: [
        {
          data: keys.map((key) => data[key]),
          backgroundColor: keys.map((_, i) => colors[i % colors.length]),
          borderColor: "transparent",
          borderWidth: 0,
          hoverOffset: 15,
        },
      ],
    };
  }, [data, labelsMap, colors, keys]);

  const options: ChartOptions<"doughnut"> = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      cutout: "70%",
      plugins: {
        legend: {
          display: false, // Отключена встроенная легенда
        },
        tooltip: {
          backgroundColor: "rgba(15, 23, 42, 0.9)",
          titleColor: "#ffffff",
          bodyColor: "#ffffff",
          borderColor: "rgba(255,255,255,0.1)",
          borderWidth: 1,
          padding: 12,
          displayColors: true,
          callbacks: {
            label: (context: TooltipItem<"doughnut">) => {
              const label = context.label || "";
              const value = context.parsed || 0;
              const percent =
                total > 0 ? ((value / total) * 100).toFixed(1) : "0.0";
              return ` ${label}: ${value} шт. (${percent}%)`;
            },
          },
        },
      },
    }),
    [total],
  );

  const centerTextPlugin = useMemo(
    () => ({
      id: "centerText",
      beforeDraw: (chart: any) => {
        const { ctx, chartArea } = chart;
        if (!chartArea) return;

        const centerX = (chartArea.left + chartArea.right) / 2;
        const centerY = (chartArea.top + chartArea.bottom) / 2;

        ctx.save();
        ctx.font = "bold 32px sans-serif";
        ctx.fillStyle = textColor;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(total.toString(), centerX, centerY);
        ctx.restore();
      },
    }),
    [total, textColor],
  );

  useEffect(() => {
    if (chartRef.current) {
      chartRef.current.update();
    }
  }, [textColor, legendColor]);

  if (total === 0) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100%",
          color: legendColor,
        }}
      >
        Нет данных для отображения
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start", // Прижимаем к верху
        height: "100%",
        width: "100%",
      }}
    >
      {/* Контейнер для самого графика */}
      <div style={{ position: "relative", width: "100%", height: "240px" }}>
        <Doughnut
          ref={chartRef}
          data={chartData}
          options={options}
          plugins={[centerTextPlugin]}
          key={`${textColor}-${legendColor}`}
        />
      </div>

      {/* Кастомная легенда сразу под графиком */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "12px",
          marginTop: "8px", // Небольшой отступ от графика
          padding: "0 10px",
        }}
      >
        {keys.map((key, index) => (
          <div
            key={key}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontSize: "13px",
              fontWeight: 500,
              color: legendColor,
            }}
          >
            <span
              style={{
                display: "inline-block",
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                backgroundColor: colors[index % colors.length],
              }}
            />
            {labelsMap[key] || key.toUpperCase()}
          </div>
        ))}
      </div>
    </div>
  );
};
