import { getLanguage, LANGUAGES, setLanguage } from "../../lib/i18n";
import { api } from "../../lib/api";
import { isAuthenticated } from "../../lib/auth";

export default function LanguageSwitcher({ className = "" }) {
  const language = getLanguage();

  async function handleChange(event) {
    const nextLanguage = event.target.value;
    setLanguage(nextLanguage);

    // язык бота и уведомлений — тот же, что у сайта
    if (isAuthenticated()) {
      await api.put("/me/notification-settings", { language: nextLanguage }).catch(() => {});
    }

    window.location.reload();
  }

  return (
    <select
      value={language}
      onChange={handleChange}
      aria-label="Language"
      className={`h-11 rounded-2xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 outline-none transition hover:bg-slate-100 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-600/15 ${className}`}
    >
      {Object.values(LANGUAGES).map((item) => (
        <option key={item.code} value={item.code}>
          {item.label}
        </option>
      ))}
    </select>
  );
}
