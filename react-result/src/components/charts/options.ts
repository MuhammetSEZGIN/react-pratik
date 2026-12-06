import { chartTheme } from "../../themes/appearance";
import type { Theme } from "../../themes/appearance";
import type { EChartsCoreOption } from "./engine";

export type ValueFormatter = (value: number | null) => string;
export type Series = { name: string; values: (number | null)[] };
export type CategoryValue = { label: string; value: number | null };

export interface AreaModel {
  categories: string[];
  series: Series[];
  format: ValueFormatter;
  formatCategory: (value: string) => string;
}

function common(theme: Theme, format: ValueFormatter) {
  const colors = chartTheme[theme];
  return {
    color: colors.palette,
    animation: false,
    textStyle: { fontFamily: "system-ui, sans-serif", color: colors.text },
    tooltip: {
      trigger: "axis",
      renderMode: "richText",
      confine: true,
      backgroundColor: colors.background,
      borderColor: colors.grid,
      textStyle: { color: colors.text },
      valueFormatter: (value: unknown) =>
        format(typeof value === "number" ? value : null),
    },
  };
}

export function areaOption(theme: Theme, model: AreaModel): EChartsCoreOption {
  const colors = chartTheme[theme];
  return {
    ...common(theme, model.format),
    legend: { top: 1, textStyle: { color: colors.text } },
    grid: {
      top: 38,
      right: 20,
      left: 12,
      bottom: 27,
      outerBoundsMode: "same",
      outerBoundsContain: "axisLabel",
    },
    xAxis: {
      type: "category",
      data: model.categories,
      axisLabel: {
        color: colors.muted,
        formatter: model.formatCategory,
        hideOverlap: true,
      },
      axisTick: { show: false },
      axisLine: { lineStyle: { color: colors.grid } },
    },
    yAxis: {
      type: "value",
      axisLabel: { color: colors.muted, formatter: model.format },
      splitLine: { lineStyle: { color: colors.grid, type: "dashed" } },
    },
    series: model.series.map((series) => ({
      name: series.name,
      data: series.values,
      type: "line",
      symbolSize: 6,
      lineStyle: { width: 2.5 },
      areaStyle: { opacity: 0.08 },
    })),
  };
}

export function horizontalOption(
  theme: Theme,
  items: CategoryValue[],
  format: ValueFormatter,
): EChartsCoreOption {
  const colors = chartTheme[theme];
  return {
    ...common(theme, format),
    grid: {
      top: 10,
      right: 24,
      left: 12,
      bottom: 28,
      outerBoundsMode: "same",
      outerBoundsContain: "axisLabel",
    },
    xAxis: {
      type: "value",
      axisLabel: { color: colors.muted, formatter: format },
      splitLine: { lineStyle: { color: colors.grid, type: "dashed" } },
    },
    yAxis: {
      type: "category",
      inverse: true,
      data: items.map(({ label }) => label),
      axisLabel: {
        color: colors.text,
        hideOverlap: true,
        width: 116,
        overflow: "truncate",
      },
      axisTick: { show: false },
      axisLine: { show: false },
    },
    series: [
      {
        type: "bar",
        data: items.map(({ value }) => value),
        barMaxWidth: 20,
        itemStyle: { borderRadius: [0, 5, 5, 0] },
      },
    ],
  };
}
