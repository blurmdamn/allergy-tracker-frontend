import { NavLink } from "react-router-dom";
import Icon from "../icons";
import { getLanguage, t } from "../../lib/i18n";
import { NAV_ITEMS } from "./navigation";

/** Боковое меню на компьютере (раскладка как раньше, в новом оформлении). */
export default function Sidebar() {
  const language = getLanguage();

  return (
    <aside className="hidden lg:block">
      <div className="sticky top-22 flex flex-col gap-4">
        <nav aria-label={t("nav.menu", language)} className="rounded-3xl border border-slate-200/70 bg-white p-2 shadow-sm">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                [
                  "flex min-h-11 items-center gap-3 rounded-2xl px-3 text-sm font-medium transition",
                  isActive
                    ? "bg-emerald-600 font-semibold text-white"
                    : "text-slate-700 hover:bg-slate-100",
                ].join(" ")
              }
            >
              <Icon name={item.icon} className="h-5 w-5 shrink-0" />
              <span className="leading-5">{t(item.label, language)}</span>
            </NavLink>
          ))}
        </nav>

        <NavLink
          to="/checkup"
          className="group flex flex-col gap-1 rounded-3xl bg-second p-4 text-on-second transition hover:opacity-95"
        >
          <span className="flex items-center justify-between text-sm font-bold">
            {t("today.startCheckup", language)}
            <Icon name="arrowRight" className="h-5 w-5 transition group-hover:translate-x-0.5" />
          </span>
          <span className="text-xs opacity-90">{t("today.checkupSubtitle", language)}</span>
        </NavLink>
      </div>
    </aside>
  );
}
