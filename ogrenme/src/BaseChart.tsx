import { useEffect, useRef } from "react";
import { init, use as register } from "echarts/core";
import type { EChartsType } from "echarts/core";
import { BarChart, LineChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import type { ChartOption } from "./chartOptions";

register([
  BarChart,
  LineChart,
  GridComponent,
  TooltipComponent,
  CanvasRenderer,
]);

interface BaseChartProps {
  label: string;
  option: ChartOption;
  onSelect?: (code: string) => void;
}

export default function BaseChart({ label, option, onSelect }: BaseChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<EChartsType>(null);

  useEffect(() => {
    // React DOM düğümünü oluşturduktan sonra ECharts bu düğümü devralır.
    const container = containerRef.current;
    if (!container) return;
    const chart = init(container);
    chartRef.current = chart;

    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(container);

    return () => {
      observer.disconnect();
      chart.dispose();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    // Dönem veya şirket değişirse aynı grafik örneğine yeni veri verilir.
    chartRef.current?.setOption(option);
  }, [option]);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart || !onSelect) return;
    const handleClick = ({ name }: { name: string }) => onSelect(name);

    chart.on("click", "series.bar", handleClick);
    return () => {
      if (!chart.isDisposed()) chart.off("click", handleClick);
    };
  }, [onSelect]);

  return (
    <div className="chart" ref={containerRef} role="img" aria-label={label} />
  );
}
