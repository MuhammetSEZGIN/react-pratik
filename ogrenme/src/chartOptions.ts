import type { BarSeriesOption, LineSeriesOption } from "echarts/charts";
import type {
  GridComponentOption,
  TooltipComponentOption,
} from "echarts/components";
import type { ComposeOption } from "echarts/core";
import {
  formatChartDate,
  formatPercent,
  formatPrice,
  formatVolume,
} from "./market";
import type { ReturnRow } from "./market";
import type { MarketSession } from "./models";

export type ChartOption = ComposeOption<
  | BarSeriesOption
  | LineSeriesOption
  | GridComponentOption
  | TooltipComponentOption
>;

type ValueFormatter = (value: number | null) => string;

const grid: GridComponentOption = {
  left: 16,
  right: 22,
  top: 18,
  bottom: 14,
  outerBoundsMode: "same",
  outerBoundsContain: "axisLabel",
};

function valueAxis(formatter: ValueFormatter) {
  return {
    type: "value" as const,
    splitNumber: 4,
    axisLabel: { formatter, hideOverlap: true, color: "#526581" },
    splitLine: { lineStyle: { color: "#e5ebf2", type: "dashed" as const } },
  };
}

function tooltipValue(format: ValueFormatter) {
  return (value: unknown) => format(typeof value === "number" ? value : null);
}

export function returnOptions(rows: ReturnRow[]): ChartOption {
  return {
    animation: false,
    grid,
    tooltip: {
      trigger: "item",
      renderMode: "richText",
      valueFormatter: tooltipValue(formatPercent),
    },
    xAxis: valueAxis(formatPercent),
    yAxis: {
      type: "category",
      inverse: true,
      // Kategoriler Y ekseninde olduğu için çubuklar yatay çizilir.
      data: rows.map((row) => row.code),
      axisLine: { onZero: false, show: false },
      axisTick: { show: false },
    },
    series: [
      {
        name: "Dönem getirisi",
        type: "bar",
        cursor: "pointer",
        barMaxWidth: 22,
        data: rows.map(({ change }) => ({
          value: change,
          itemStyle: {
            color:
              change === null || change === 0
                ? "#8292a6"
                : change > 0
                  ? "#177d67"
                  : "#b83d51",
            borderRadius: 3,
          },
        })),
      },
    ],
  };
}

export function historyOptions(
  history: MarketSession[],
  metric: "close" | "tradingValue",
): ChartOption {
  const isPrice = metric === "close";
  const format = isPrice ? formatPrice : formatVolume;
  const data = history.map((row) => row[metric]);

  return {
    animation: false,
    grid,
    tooltip: {
      trigger: "axis",
      renderMode: "richText",
      valueFormatter: tooltipValue(format),
    },
    xAxis: {
      type: "category",
      data: history.map((row) => row.date),
      boundaryGap: !isPrice,
      axisTick: { show: false },
      axisLabel: { formatter: formatChartDate, hideOverlap: true },
    },
    yAxis: { ...valueAxis(format), scale: isPrice },
    series: [
      isPrice
        ? {
            name: "Kapanış fiyatı",
            type: "line",
            data,
            showSymbol: false,
            itemStyle: { color: "#275881" },
            areaStyle: { color: "#275881", opacity: 0.13 },
            lineStyle: { width: 3 },
          }
        : {
            name: "İşlem hacmi",
            type: "bar",
            data,
            itemStyle: { color: "#b83d51", borderRadius: [4, 4, 0, 0] },
            barMaxWidth: 32,
          },
    ],
  };
}
