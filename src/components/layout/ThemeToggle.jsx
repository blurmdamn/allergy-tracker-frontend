import Icon from "../icons";
import useTheme from "../../hooks/useTheme";
import { getLanguage, t } from "../../lib/i18n";

/** Кнопка в шапке: переключает светлую/тёмную тему. */
export default function ThemeToggle({ className = "" }) {
  const { theme, setPreference } = useTheme();
  const language = getLanguage();
  const next = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={() => setPreference(next)}
      className={`grid h-11 w-11 place-items-center rounded-2xl text-slate-700 transition hover:bg-slate-100 ${className}`}
      aria-label={`${t("theme.title", language)}: ${t(`theme.${next}`, language)}`}
      title={t(`theme.${next}`, language)}
    >
      <Icon name={theme === "dark" ? "sun" : "moon"} className="h-5 w-5" />
    </button>
  );
}
