import { useEffect, useState } from "react";
import { tableFeatures, useTable } from "@tanstack/react-table";
import type { ColumnDef } from "@tanstack/react-table";
import BaseChart from "./BaseChart";
import { historyOptions, returnOptions } from "./chartOptions";
import {
  formatDate,
  formatMoney,
  formatPercent,
  formatShare,
  getHistory,
  getReturns,
  periods,
} from "./market";
import type { Period, ReturnRow } from "./market";
import { loadMarketSnapshot } from "./marketApi";
import type {
  Company,
  CompanyProfile as Profile,
  MarketSnapshot,
} from "./models";

const returnsFeatures = tableFeatures({});
const returnColumns: ColumnDef<typeof returnsFeatures, ReturnRow>[] = [
  { accessorKey: "name", header: "Şirket" },
  { accessorKey: "change", header: "Getiri" },
];

interface ReturnsTableProps {
  rows: ReturnRow[];
  selectedCode: string;
  onSelect: (code: string) => void;
}

function ReturnsTable({ rows, selectedCode, onSelect }: ReturnsTableProps) {
  const table = useTable({
    features: returnsFeatures,
    columns: returnColumns,
    data: rows,
    getRowId: (row) => row.code,
  });
  return (
    <table aria-label="Dönem getirileri">
      <thead>
        {table.getHeaderGroups().map((group) => (
          <tr key={group.id}>
            {group.headers.map((header) => (
              <th key={header.id} scope="col">
                <table.FlexRender header={header} />
              </th>
            ))}
          </tr>
        ))}
      </thead>
      <tbody>
        {table.getRowModel().rows.map(({ original: row }) => (
          <tr
            key={row.code}
            className={row.code === selectedCode ? "selected-row" : ""}
          >
            <td>
              <button
                type="button"
                aria-pressed={row.code === selectedCode}
                onClick={() => onSelect(row.code)}
              >
                <strong>{row.code}</strong>
                <span>{row.name}</span>
              </button>
            </td>
            <td
              className={
                row.change === null
                  ? ""
                  : row.change > 0
                    ? "gain"
                    : row.change < 0
                      ? "loss"
                      : ""
              }
            >
              {formatPercent(row.change)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function CompanyProfile({ profile }: { profile: Profile }) {
  return (
    <section
      className="card company-profile"
      aria-label="Şirket profili ve ortakları"
    >
      <div className="card-head">
        <h3>Şirket profili</h3>
        <span>Temsili şirket bilgileri</span>
      </div>
      <div className="company-profile-body">
        <dl>
          <div>
            <dt>Ticaret unvanı</dt>
            <dd>{profile.legalName}</dd>
          </div>
          <div>
            <dt>Sektör</dt>
            <dd>{profile.sector}</dd>
          </div>
          <div>
            <dt>Merkez</dt>
            <dd>{profile.city}</dd>
          </div>
          <div>
            <dt>Ödenmiş sermaye</dt>
            <dd>{formatMoney(profile.paidInCapital)}</dd>
          </div>
          <div>
            <dt>Bildirim tarihi</dt>
            <dd>{formatDate(profile.reportedAt)}</dd>
          </div>
        </dl>
        <table aria-label="Ortaklık yapısı">
          <caption>Ortaklık yapısı</caption>
          <thead>
            <tr>
              <th scope="col">Ortak</th>
              <th scope="col">Sermaye payı</th>
              <th scope="col">Oy hakkı</th>
            </tr>
          </thead>
          <tbody>
            {profile.shareholders.map((owner) => (
              <tr key={owner.name}>
                <td>{owner.name}</td>
                <td>{formatShare(owner.capitalSharePercent)}</td>
                <td>{formatShare(owner.votingSharePercent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function CompanyDetail({
  company,
  period,
  asOf,
}: {
  company: Company;
  period: Period;
  asOf: string;
}) {
  const history = getHistory(company, period, asOf);

  return (
    <section className="detail" aria-label="Şirket detayı">
      <h2>
        {company.name} <span>{company.code}</span>
      </h2>
      <div className="detail-grid">
        <section className="card">
          <div className="card-head">
            <h3>Kapanış fiyatı</h3>
            <span>TL</span>
          </div>
          <BaseChart
            label="Kapanış fiyatı"
            option={historyOptions(history, "close")}
          />
        </section>
        <section className="card">
          <div className="card-head">
            <h3>İşlem hacmi</h3>
            <span>Milyon TL</span>
          </div>
          <BaseChart
            label="İşlem hacmi"
            option={historyOptions(history, "tradingValue")}
          />
        </section>
      </div>
      <CompanyProfile profile={company.companyProfile} />
    </section>
  );
}

function MarketDashboard({ snapshot }: { snapshot: MarketSnapshot }) {
  // Kullanıcının değiştirebildiği iki değer React state'inde tutulur.
  const [period, setPeriod] = useState<Period>(3);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const selectedCompany =
    snapshot.companies.find((company) => company.code === selectedCode) ??
    snapshot.companies[0];
  if (!selectedCompany) return null;

  // Grafik ve tablo, dönem değişince aynı satırlardan yeniden üretilir.
  const rows = getReturns(snapshot, period);

  return (
    <>
      <div className="intro">
        <h1>GYO piyasa özeti</h1>
        <p>
          Dönem seçin ve fiyat geçmişiyle şirket profilini görmek için bir
          şirkete tıklayın.
        </p>
        <small>Veri tarihi {formatDate(snapshot.asOf)}</small>
      </div>
      <div className="overview-grid">
        <section className="card" aria-label="Getiri grafiği">
          <div className="card-head chart-heading">
            <h2>Dönemsel getiri</h2>
            <div className="periods" role="group" aria-label="Getiri dönemi">
              {periods.map(({ months, label }) => (
                <button
                  key={months}
                  type="button"
                  aria-pressed={period === months}
                  onClick={() => setPeriod(months)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <BaseChart
            label="Şirketlerin dönemsel getirileri"
            option={returnOptions(rows)}
            onSelect={setSelectedCode}
          />
        </section>
        <section className="card" aria-label="Şirket listesi">
          <div className="card-head">
            <h2>Şirketler</h2>
          </div>
          <ReturnsTable
            rows={rows}
            selectedCode={selectedCompany.code}
            onSelect={setSelectedCode}
          />
        </section>
      </div>
      <CompanyDetail
        company={selectedCompany}
        period={period}
        asOf={snapshot.asOf}
      />
    </>
  );
}

export default function App() {
  const [snapshot, setSnapshot] = useState<MarketSnapshot | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    loadMarketSnapshot()
      .then((data) => {
        if (active) setSnapshot(data);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  function retry() {
    setFailed(false);
    setAttempt((previous) => previous + 1);
  }

  return (
    <>
      <header className="topbar">
        <div className="page topbar-inner">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            Grafik Atölyesi
          </div>
          <div className="topbar-actions">
            <span className="data-tag">Temsili veri</span>
            <a className="page-link" href={`${import.meta.env.BASE_URL}src/turkey.html`}>
              Türkiye haritası
            </a>
          </div>
        </div>
      </header>
      <main className="page">
        {failed ? (
          <div className="card status-card" role="alert">
            Piyasa verisi yüklenemedi.{" "}
            <button type="button" onClick={retry}>
              Tekrar dene
            </button>
          </div>
        ) : !snapshot ? (
          <p className="card status-card" role="status">
            Piyasa verisi yükleniyor.
          </p>
        ) : snapshot.companies.length ? (
          <MarketDashboard snapshot={snapshot} />
        ) : (
          <p className="card status-card" role="status">
            Şirket kaydı bulunamadı.
          </p>
        )}
      </main>
    </>
  );
}
