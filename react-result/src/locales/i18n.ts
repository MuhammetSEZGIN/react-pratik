import i18n from "i18next";
import { initReactI18next, useTranslation } from "react-i18next";
import type { Language } from "../types/domain";
import { tr } from "./tr";
import { en } from "./en";

const initial =
  localStorage.getItem("bisiklet-agi-language") === "en" ? "en" : "tr";

void i18n.use(initReactI18next).init({
  resources: { tr: { translation: tr }, en: { translation: en } },
  lng: initial,
  fallbackLng: "tr",
  interpolation: { escapeValue: false },
});

export function useLocale() {
  const { t, i18n } = useTranslation();
  const lang: Language = i18n.resolvedLanguage === "en" ? "en" : "tr";
  return { t, lang };
}

export default i18n;
