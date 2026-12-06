import { useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Bike,
  CalendarDays,
  MapPin,
  ParkingCircle,
} from "lucide-react";
import { AreaChart, HorizontalBarChart } from "../../components/charts/Charts";
import {
  distributionAlternative,
  seriesAlternative,
} from "../../components/charts/alternatives";
import { Metric } from "../../components/common/Page";
import { SelectFilter } from "../../components/filters/Filters";
import { DataTable } from "../../components/tables/DataTable";
import type { TableColumn } from "../../components/tables/DataTable";
import { useLocale } from "../../locales/i18n";
import { districts } from "../../types/domain";
import { formatDate, number } from "../../utils/format";
import { dates, stations } from "./data";

const sum = (values: number[]) =>
  values.reduce((total, value) => total + value, 0);

export default function Dashboard() {
  const { t, lang } = useLocale();
  const [district, setDistrict] = useState("");
  const visible = stations.filter(
    (station) => !district || station.district === district,
  );
  const rows = visible.map((station) => ({
    ...station,
    departures: sum(station.days.map(([departures]) => departures)),
    returns: sum(station.days.map(([, returns]) => returns)),
  }));
  const count = (value: number | null) => number(value, lang);
  const date = (value: string) => formatDate(value, lang, true);
  const series = [
    {
      name: t("departures"),
      values: dates.map((_, day) =>
        sum(visible.map((station) => station.days[day]?.[0] ?? 0)),
      ),
    },
    {
      name: t("returns"),
      values: dates.map((_, day) =>
        sum(visible.map((station) => station.days[day]?.[1] ?? 0)),
      ),
    },
  ];
  const ranking = [...rows]
    .sort((a, b) => b.departures - a.departures)
    .map((row) => ({ label: row.name[lang], value: row.departures }));
  const columns: TableColumn<(typeof rows)[number]>[] = [
    {
      id: "name",
      title: t("station"),
      value: (row) => row.name[lang],
      fixed: true,
    },
    { id: "id", title: t("stationId"), value: (row) => row.id },
    { id: "district", title: t("district"), value: (row) => t(row.district) },
    { id: "docks", title: t("docks"), value: (row) => row.docks },
    {
      id: "departures",
      title: t("departures"),
      value: (row) => row.departures,
    },
    { id: "returns", title: t("returns"), value: (row) => row.returns },
  ];

  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <h1>{t("overview")}</h1>
          <p>{t("intro")}</p>
        </div>
        <div className="hero-date">
          <CalendarDays size={18} aria-hidden="true" />
          <div>
            <span>{t("sample")}</span>
            <strong>
              {date(dates[0]!)} – {formatDate(dates.at(-1)!, lang)}
            </strong>
          </div>
        </div>
      </section>

      <div className="dashboard-filter">
        <SelectFilter
          label={t("district")}
          value={district}
          onChange={setDistrict}
          options={[
            { value: "", label: t("allDistricts") },
            ...districts.map((value) => ({ value, label: t(value) })),
          ]}
        />
      </div>

      <div className="metrics">
        <Metric
          label={t("departures")}
          value={count(sum(rows.map((row) => row.departures)))}
          icon={<ArrowUpRight size={18} />}
        />
        <Metric
          label={t("returns")}
          value={count(sum(rows.map((row) => row.returns)))}
          icon={<ArrowDownLeft size={18} />}
        />
        <Metric
          label={t("activeStations")}
          value={count(rows.length)}
          icon={<MapPin size={18} />}
        />
        <Metric
          label={t("docks")}
          value={count(sum(rows.map((row) => row.docks)))}
          icon={<ParkingCircle size={18} />}
        />
      </div>

      <div className="dashboard-grid">
        <AreaChart
          title={t("dailyActivity")}
          height={284}
          model={{
            categories: dates,
            series,
            format: count,
            formatCategory: date,
          }}
          {...seriesAlternative(
            t("dailyActivity"),
            t("date"),
            dates.map(date),
            series,
            count,
          )}
        />
        <HorizontalBarChart
          title={t("departuresByStation")}
          height={284}
          items={ranking}
          format={count}
          {...distributionAlternative(
            t("departuresByStation"),
            t("station"),
            t("departures"),
            ranking,
            count,
          )}
        />
      </div>

      <section
        id="istasyonlar"
        className="card table-card station-table"
        aria-labelledby="station-list-heading"
      >
        <div className="card-head">
          <h2 id="station-list-heading">
            <Bike size={19} aria-hidden="true" /> {t("stationList")}
          </h2>
        </div>
        <DataTable name={t("stationList")} rows={rows} columns={columns} />
      </section>
    </>
  );
}
