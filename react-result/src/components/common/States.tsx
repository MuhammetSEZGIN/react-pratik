import { AlertCircle, Database } from "lucide-react";
import { useLocale } from "../../locales/i18n";

export function EmptyState() {
  const { t } = useLocale();
  return (
    <div className="empty-state" role="status">
      <Database size={23} />
      <p>{t("noData")}</p>
    </div>
  );
}

export function ErrorState({ retry }: { retry?: () => void }) {
  const { t } = useLocale();
  return (
    <div className="empty-state" role="alert">
      <AlertCircle size={23} />
      <p>{t("failure")}</p>
      {retry && (
        <button className="button" onClick={retry}>
          {t("retry")}
        </button>
      )}
    </div>
  );
}
