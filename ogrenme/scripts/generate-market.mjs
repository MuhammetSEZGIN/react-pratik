import { writeFileSync } from "node:fs";

const start = Date.UTC(2026, 5, 4);
const end = Date.UTC(2026, 11, 4);
const dayMs = 24 * 60 * 60 * 1000;
const dateString = (time) => new Date(time).toISOString().slice(0, 10);
const round = (value) => Math.round(value * 100) / 100;

function tradingHistory(companyIndex) {
  const history = [];

  for (let time = start; time <= end; time += dayMs) {
    const weekday = new Date(time).getUTCDay();
    if (weekday === 0 || weekday === 6) continue;

    const day = (time - start) / dayMs;
    const date = dateString(time);
    const sample = day + companyIndex * 11;
    if (time > start && time < end && (sample % 31 === 0 || sample % 43 === 0)) {
      const missing = sample % 43 === 0;
      history.push({
        date,
        status: missing ? "missing" : "no-trade",
        open: null,
        high: null,
        low: null,
        close: null,
        tradedQuantity: missing ? null : 0,
        tradingValue: missing ? null : 0,
      });
      continue;
    }

    const base = 12 + companyIndex * 7;
    const trend = (2 - companyIndex) * day * 0.016;
    const close = round(base + trend + 1.3 * Math.sin(sample / 15));
    const open = round(close + 0.31 * Math.cos(sample / 3));
    const tradedQuantity = Math.round(420_000 + 95_000 * Math.sin(sample / 9));
    history.push({
      date,
      status: "traded",
      open,
      high: round(Math.max(open, close) + 0.18),
      low: round(Math.min(open, close) - 0.16),
      close,
      tradedQuantity,
      tradingValue: round(tradedQuantity * ((open + close) / 2)),
    });
  }

  return history;
}

const cities = ["İstanbul", "Ankara", "İzmir", "Bursa", "Eskişehir"];
const snapshot = {
  schemaVersion: 1,
  source: "mock",
  asOf: dateString(end),
  currency: "TRY",
  timeZone: "Europe/Istanbul",
  granularity: "1d",
  companies: cities.map((city, index) => {
    const id = String(index + 1).padStart(2, "0");
    const capitalShare = 51 + index * 2;
    const votingShare = 55 + index;
    return {
      code: `DEMO-${id}`,
      name: `Örnek GYO ${id}`,
      market: "Örnek Piyasa",
      instrumentType: "GYO",
      companyProfile: {
        issuerId: `DEMO-ISSUER-${id}`,
        legalName: `Örnek Gayrimenkul Yatırım Ortaklığı ${id}`,
        sector: "Gayrimenkul Yatırım Ortaklıkları",
        city,
        paidInCapital: 120_000_000 + index * 25_000_000,
        reportedAt: "2026-11-30",
        shareholders: [
          {
            name: "Örnek ana ortak",
            capitalSharePercent: capitalShare,
            votingSharePercent: votingShare,
          },
          {
            name: "Diğer pay sahipleri",
            capitalSharePercent: 100 - capitalShare,
            votingSharePercent: 100 - votingShare,
          },
        ],
      },
      history: tradingHistory(index),
    };
  }),
};

writeFileSync(
  new URL("../public/data/market.json", import.meta.url),
  `${JSON.stringify(snapshot, null, 2)}\n`,
);
