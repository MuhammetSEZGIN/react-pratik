import { DataTable } from "../tables/DataTable";
import type { TableColumn } from "../tables/DataTable";
import type { CategoryValue, Series, ValueFormatter } from "./options";

export function distributionAlternative(
  title: string,
  label: string,
  measure: string,
  rows: CategoryValue[],
  format: ValueFormatter,
) {
  const columns: TableColumn<CategoryValue>[] = [
    { id: "category", title: label, value: (row) => row.label, fixed: true },
    {
      id: "measure",
      title: measure,
      value: (row) => row.value,
      render: (row) => format(row.value),
    },
  ];
  return {
    table: <DataTable name={title} rows={rows} columns={columns} compact />,
    csv: {
      headers: [label, measure],
      rows: rows.map((row) => [row.label, row.value]),
    },
  };
}

export function seriesAlternative(
  title: string,
  label: string,
  categories: string[],
  series: Series[],
  formatter: ValueFormatter | ValueFormatter[],
) {
  const rows = categories.map((category, index) => ({
    category,
    values: series.map((item) => item.values[index] ?? null),
  }));
  const columns: TableColumn<(typeof rows)[number]>[] = [
    { id: "category", title: label, value: (row) => row.category, fixed: true },
    ...series.map((item, index) => ({
      id: String(index),
      title: item.name,
      value: (row: (typeof rows)[number]) => row.values[index] ?? null,
      render: (row: (typeof rows)[number]) => {
        const format =
          typeof formatter === "function" ? formatter : formatter[index];
        return format?.(row.values[index] ?? null) ?? "—";
      },
    })),
  ];
  return {
    table: <DataTable name={title} rows={rows} columns={columns} compact />,
    csv: {
      headers: [label, ...series.map((item) => item.name)],
      rows: rows.map((row) => [row.category, ...row.values]),
    },
  };
}
