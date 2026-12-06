import { useEffect } from "react";
import type { ReactNode } from "react";
import { Bike, Moon, Sun } from "lucide-react";
import i18n, { useLocale } from "../../locales/i18n";
import { useAppearance } from "../../themes/appearance";

export default function Layout({ children }: { children: ReactNode }) {
  const { t, lang } = useLocale();
  const { theme, toggleTheme } = useAppearance();
  const themeLabel = t(theme === "light" ? "dark" : "light");

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t("brand");
  }, [lang, t]);

  function chooseLanguage(next: "tr" | "en") {
    localStorage.setItem("bisiklet-agi-language", next);
    void i18n.changeLanguage(next);
  }

  return (
    <>
      <a href="#main-content" className="skip-link">
        {t("skip")}
      </a>
      <header className="site-header">
        <div className="layout header-inner">
          <a href="#main-content" className="brand">
            <span className="brand-mark">
              <Bike size={23} aria-hidden="true" />
            </span>
            <strong className="brand-name">{t("brand")}</strong>
          </a>
          <div className="header-tools">
            <div
              className="language-tool segmented"
              role="group"
              aria-label={t("language")}
            >
              <button
                type="button"
                lang="tr"
                aria-label="Türkçe"
                aria-pressed={lang === "tr"}
                onClick={() => chooseLanguage("tr")}
              >
                TR
              </button>
              <button
                type="button"
                lang="en"
                aria-label="English"
                aria-pressed={lang === "en"}
                onClick={() => chooseLanguage("en")}
              >
                EN
              </button>
            </div>
            <button
              type="button"
              className="icon-button"
              aria-label={themeLabel}
              title={themeLabel}
              onClick={toggleTheme}
            >
              {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
            </button>
          </div>
        </div>
      </header>
      <main id="main-content" className="layout content" tabIndex={-1}>
        {children}
      </main>
    </>
  );
}
