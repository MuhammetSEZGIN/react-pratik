import type { ExchangeRate } from "../Dtos/ExchangeRate";

export async function fetchRates(
  signal?: AbortSignal,
): Promise<ExchangeRate[]> {
  const response = await fetch(
    "https://api.frankfurter.dev/v/rates?base=EUR&quotes=TRY&from=2025-01-01&to=2025-01-31",
    { signal: signal },
  );
  if (!response.ok) {
    throw new Error(`HTTP Error: ${response.status}`);
  }
  return (await response.json()) as ExchangeRate[];
}
