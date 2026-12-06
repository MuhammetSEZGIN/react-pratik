import type { Language } from "../types/domain";
import { parseDate } from "./dates";

const locale = (language: Language) => (language === "tr" ? "tr-TR" : "en-US");
const numberFormats = new Map<string, Intl.NumberFormat>();

function numberFormat(language: Language, options: Intl.NumberFormatOptions) {
  const key = `${language}:${JSON.stringify(options)}`;
  let format = numberFormats.get(key);
  if (!format) {
    format = new Intl.NumberFormat(locale(language), options);
    numberFormats.set(key, format);
  }
  return format;
}

export function number(value: number | null, language: Language, digits = 0) {
  return value === null
    ? "—"
    : numberFormat(language, { maximumFractionDigits: digits }).format(value);
}

export function formatDate(value: string, language: Language, short = false) {
  return new Intl.DateTimeFormat(locale(language), {
    day: "numeric",
    month: "short",
    ...(short ? {} : { year: "numeric" }),
    timeZone: "UTC",
  }).format(parseDate(value));
}

export function searchText(value: string) {
  return value
    .replace(/[İIı]/g, "i")
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}
