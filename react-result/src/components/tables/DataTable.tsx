import { useMemo } from "react";
import type { ReactNode } from "react";
import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import type { ColumnDef, RowData } from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Download,
  Search,
} from "lucide-react";
import { useLocale } from "../../locales/i18n";
import { csvText, download } from "../../utils/download";
import { searchText } from "../../utils/format";

export interface TableColumn<T> {
  id: string;
  title: string;
  value: (row: T) => string | number | null;
  render?: (row: T) => ReactNode;
  fixed?: boolean;
}

const features = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  columnVisibilityFeature,
  rowSortingFeature,
  rowPaginationFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
});

export function DataTable<T extends RowData>({
  name,
  rows,
  columns,
  pageSize = 8,
  search = true,
  compact = false,
}: {
  name: string;
  rows: T[];
  columns: TableColumn<T>[];
  pageSize?: number;
  search?: boolean;
  compact?: boolean;
}) {
  const { t } = useLocale();
  const definitions = useMemo<ColumnDef<typeof features, T, unknown>[]>(
    () =>
      columns.map((column) => ({
        id: column.id,
        header: column.title,
        accessorFn: (row) => column.value(row) ?? undefined,
        enableHiding: !column.fixed,
        sortUndefined: "last",
        cell: ({ row }) =>
          column.render
            ? column.render(row.original)
            : (column.value(row.original) ?? "—"),
      })),
    [columns],
  );
  const table = useTable({
    features,
    columns: definitions,
    data: rows,
    initialState: { pagination: { pageIndex: 0, pageSize } },
    enableSortingRemoval: false,
    globalFilterFn: (row, id, value: string) =>
      searchText(String(row.getValue(id) ?? "")).includes(
        searchText(value.trim()),
      ),
    getColumnCanGlobalFilter: () => true,
  });
  const visible = table.getVisibleLeafColumns();
  const filtered = table.getPrePaginatedRowModel().rows;
  const tableRows = table.getRowModel().rows;
  const columnMap = new Map(columns.map((column) => [column.id, column]));
  const pages = table.getPageCount();

  function exportCsv() {
    const selected = visible.map((column) => columnMap.get(column.id)!);
    download(
      `${name}.csv`,
      csvText(
        selected.map((column) => column.title),
        filtered.map((row) =>
          selected.map((column) => column.value(row.original)),
        ),
      ),
    );
  }

  return (
    <div className={`data-table${compact ? " compact-table" : ""}`}>
      {!compact && (
        <div className="table-tools">
          {search && (
            <label className="search-input">
              <Search size={16} />
              <input
                type="search"
                aria-label={t("search")}
                placeholder={t("search")}
                value={table.state.globalFilter ?? ""}
                onChange={(event) => {
                  table.setGlobalFilter(event.target.value);
                  table.setPageIndex(0);
                }}
              />
            </label>
          )}
          <div className="table-actions">
            <details className="menu-details">
              <summary className="button">
                <Columns3 size={16} />
                {t("columns")}
              </summary>
              <div className="popover">
                {table.getAllLeafColumns().map((column) => (
                  <label className="check-line" key={column.id}>
                    <input
                      type="checkbox"
                      checked={column.getIsVisible()}
                      disabled={
                        !column.getCanHide() ||
                        (visible.length === 1 && column.getIsVisible())
                      }
                      onChange={column.getToggleVisibilityHandler()}
                    />
                    {columnMap.get(column.id)?.title}
                  </label>
                ))}
              </div>
            </details>
            <button
              type="button"
              className="button"
              onClick={exportCsv}
              disabled={!filtered.length}
            >
              <Download size={16} />
              {t("csv")}
            </button>
          </div>
        </div>
      )}
      <div
        className="table-scroll"
        tabIndex={0}
        role="region"
        aria-label={name}
      >
        <table aria-label={name}>
          <thead>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => {
                  const sorted = header.column.getIsSorted();
                  const title =
                    columnMap.get(header.column.id)?.title ?? header.column.id;
                  const Icon =
                    sorted === "asc"
                      ? ArrowUp
                      : sorted === "desc"
                        ? ArrowDown
                        : ArrowUpDown;
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      aria-sort={
                        sorted
                          ? sorted === "asc"
                            ? "ascending"
                            : "descending"
                          : undefined
                      }
                    >
                      <button
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                        aria-label={t("sortBy", { column: title })}
                      >
                        {title}
                        <Icon size={13} aria-hidden="true" />
                      </button>
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {tableRows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id}>
                    <table.FlexRender cell={cell} />
                  </td>
                ))}
              </tr>
            ))}
            {!tableRows.length && (
              <tr>
                <td
                  colSpan={Math.max(visible.length, 1)}
                  className="table-empty"
                >
                  {t("noData")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {(!compact || pages > 1) && (
        <div className="table-footer">
          <span>{t("countResult", { count: filtered.length })}</span>
          <div className="pagination">
            <button
              type="button"
              className="icon-button"
              aria-label={t("previous")}
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.previousPage()}
            >
              <ChevronLeft size={17} />
            </button>
            <span>
              {t("pageCount", {
                current: pages ? table.state.pagination.pageIndex + 1 : 0,
                pages,
              })}
            </span>
            <button
              type="button"
              className="icon-button"
              aria-label={t("next")}
              disabled={!table.getCanNextPage()}
              onClick={() => table.nextPage()}
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
