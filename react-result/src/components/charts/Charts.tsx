import { useMemo } from "react";
import { useAppearance } from "../../themes/appearance";
import { BaseChart } from "./BaseChart";
import type { BaseChartProps } from "./BaseChart";
import { areaOption, horizontalOption } from "./options";
import type { AreaModel, CategoryValue, ValueFormatter } from "./options";

type ChartProps = Omit<BaseChartProps, "option">;

export function AreaChart({
  model,
  ...props
}: ChartProps & { model: AreaModel }) {
  const { theme } = useAppearance();
  const option = useMemo(() => areaOption(theme, model), [theme, model]);
  return (
    <BaseChart
      {...props}
      option={option}
      empty={
        !model.series.some((series) =>
          series.values.some((value) => value !== null),
        )
      }
    />
  );
}

export function HorizontalBarChart({
  items,
  format,
  ...props
}: ChartProps & { items: CategoryValue[]; format: ValueFormatter }) {
  const { theme } = useAppearance();
  const option = useMemo(
    () => horizontalOption(theme, items, format),
    [theme, items, format],
  );
  return <BaseChart {...props} option={option} empty={!items.length} />;
}
