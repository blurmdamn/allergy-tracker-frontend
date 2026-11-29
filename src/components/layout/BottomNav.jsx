import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import Icon from "../icons";
import { logout } from "../../lib/auth";
import { getLanguage, t } from "../../lib/i18n";
import { MOBILE_MORE, MOBILE_TABS } from "./navigation";

/** Нижнее меню на телефоне + выдвижная панель «Ещё». */
export default function BottomNav() {
  const language = getLanguage();
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    if (!moreOpen) return undefined;
    const onKey = (event) => event.key === "Escape" && setMoreOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [moreOpen]);

  const moreActive = MOBILE_MORE.some((item) => location.pathname.startsWith(item.to));

  return (
    <>
      {moreOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 animate-fade bg-slate-950/40"
            aria-label={t("checkup.close", language)}
            onClick={() => setMoreOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t("nav.more", language)}
            className="absolute inset-x-3 bottom-24 animate-rise rounded-3xl border border-slate-200/70 bg-white p-2 shadow-xl"
          >
            {MOBILE_MORE.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMoreOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-12 items-center gap-3 rounded-2xl px-4 text-base font-medium ${
                    isActive ? "bg-emerald-50 text-emerald-700" : "text-slate-800 hover:bg-slate-100"
                  }`
                }
              >
                <Icon name={item.icon} className="h-5 w-5" />
                {t(item.label, language)}
              </NavLink>
            ))}
            <div className="my-1 h-px bg-slate-100" />
            <button
              type="button"
              onClick={logout}
              className="flex min-h-12 w-full items-center gap-3 rounded-2xl px-4 text-base font-medium text-slate-800 hover:bg-slate-100"
            >
              <Icon name="logout" className="h-5 w-5" />
              {t("nav.logout", language)}
            </button>
          </div>
        </div>
      )}

      <nav
        aria-label={t("nav.menu", language)}
        className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/70 bg-white/90 px-2 pt-2 backdrop-blur-lg lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5">
          {MOBILE_TABS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMoreOpen(false)}
              className={({ isActive }) =>
                `flex min-h-12 flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-semibold transition ${
                  isActive ? "text-emerald-600" : "text-slate-500"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={`grid h-8 w-12 place-items-center rounded-full transition ${isActive ? "bg-emerald-50" : ""}`}>
                    <Icon name={item.icon} className="h-5 w-5" strokeWidth={isActive ? 2.4 : 2} />
                  </span>
                  {t(item.label, language)}
                </>
              )}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={() => setMoreOpen((open) => !open)}
            aria-expanded={moreOpen}
            className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-semibold ${
              moreOpen || moreActive ? "text-emerald-600" : "text-slate-500"
            }`}
          >
            <span className={`grid h-8 w-12 place-items-center rounded-full ${moreOpen || moreActive ? "bg-emerald-50" : ""}`}>
              <Icon name={moreOpen ? "x" : "grid"} className="h-5 w-5" />
            </span>
            {t("nav.more", language)}
          </button>
        </div>
      </nav>
    </>
  );
}
