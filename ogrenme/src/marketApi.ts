import type { MarketSnapshot } from "./models";

let request: Promise<MarketSnapshot> | undefined;

export function loadMarketSnapshot(): Promise<MarketSnapshot> {
  // Aynı sayfadaki tüketiciler ilk başarılı yanıtı paylaşır.
  request ??= globalThis
    .fetch(`${import.meta.env.BASE_URL}data/market.json`)
    .then(async (response) => {
      if (!response.ok)
        throw new Error(`Piyasa verisi isteği başarısız (${response.status}).`);

      const data: unknown = await response.json();
      if (
        typeof data !== "object" ||
        data === null ||
        !("schemaVersion" in data) ||
        data.schemaVersion !== 1 ||
        !("currency" in data) ||
        data.currency !== "TRY" ||
        !("companies" in data) ||
        !Array.isArray(data.companies)
      ) {
        throw new Error("Beklenen piyasa veri modeli bulunamadı.");
      }
      // Prototip temel alanları kontrol eder. İç kayıtlar yerel fikstürden gelir.
      return data as MarketSnapshot;
    })
    .catch((error) => {
      request = undefined;
      throw error;
    });

  return request;
}
