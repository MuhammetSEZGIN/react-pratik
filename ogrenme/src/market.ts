import type { Company, MarketSession, MarketSnapshot } from "./models";

export const periods = [
  { months: 1, label: "1 ay" },
  { months: 3, label: "3 ay" },
  { months: 6, label: "6 ay" },
] as const;

export type Period = (typeof periods)[number]["months"];

export interface ReturnRow {
  code: string;
  name: string;
  change: number | null;
}

function periodStart(asOf: string, monthCount: Period) {
  const date = new Date(`${asOf}T00:00:00Z`);
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() - monthCount);
  const lastDay = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0),
  ).getUTCDate();
  date.setUTCDate(Math.min(day, lastDay));
  return date.toISOString().slice(0, 10);
}

export function getHistory(
  company: Company,
  monthCount: Period,
  asOf: string,
): MarketSession[] {
  const from = periodStart(asOf, monthCount);
  return company.history.filter(({ date }) => date >= from && date <= asOf);
}

export function getReturns(
  snapshot: MarketSnapshot,
  monthCount: Period,
): ReturnRow[] {
  const from = periodStart(snapshot.asOf, monthCount);
  return snapshot.companies
    .map((company) => {
      // Başlangıç tatilse önceki kapanış, bitişte ise dönem içindeki son fiyat kullanılır.
      const start = company.history.findLast(
        ({ date, close }) => date <= from && close !== null,
      );
      const end = company.history.findLast(
        ({ date, close }) =>
          date >= from && date <= snapshot.asOf && close !== null,
      );
      const startPrice = start?.close;
      const endPrice = end?.close;
      const change =
        startPrice != null && startPrice > 0 && endPrice != null
          ? endPrice / startPrice - 1
          : null;
      return { code: company.code, name: company.name, change };
    })
    .sort((a, b) => (b.change ?? -Infinity) - (a.change ?? -Infinity));
}

const percent = new Intl.NumberFormat("tr-TR", {
  style: "percent",
  signDisplay: "exceptZero",
  maximumFractionDigits: 1,
});
const price = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
});
const money = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
  maximumFractionDigits: 0,
});
const quantity = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 });
const date = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const chartDate = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

export const formatPercent = (value: number | null) =>
  value == null ? "—" : percent.format(value);
export const formatPrice = (value: number | null) =>
  value == null ? "—" : price.format(value);
export const formatMoney = (value: number) => money.format(value);
export const formatShare = (value: number) => `%${quantity.format(value)}`;
export const formatVolume = (value: number | null) =>
  value == null ? "—" : `${quantity.format(value / 1_000_000)} mn TL`;
export const formatDate = (value: string) =>
  date.format(new Date(`${value}T00:00:00Z`));
export const formatChartDate = (value: string) =>
  chartDate.format(new Date(`${value}T00:00:00Z`));
