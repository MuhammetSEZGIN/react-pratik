export interface MarketSnapshot {
  schemaVersion: 1;
  source: "mock";
  asOf: string;
  currency: "TRY";
  timeZone: string;
  granularity: "1d";
  companies: Company[];
}

export interface Company {
  code: string;
  name: string;
  market: "Örnek Piyasa";
  instrumentType: "GYO";
  companyProfile: CompanyProfile;
  history: MarketSession[];
}

export interface CompanyProfile {
  issuerId: string;
  legalName: string;
  sector: string;
  city: string;
  paidInCapital: number;
  reportedAt: string;
  shareholders: Shareholder[];
}

export interface Shareholder {
  name: string;
  capitalSharePercent: number;
  votingSharePercent: number;
}

export interface MarketSession {
  date: string;
  status: "traded" | "no-trade" | "missing";
  open: number | null;
  high: number | null;
  low: number | null;
  close: number | null;
  tradedQuantity: number | null;
  tradingValue: number | null;
}
