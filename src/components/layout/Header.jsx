import { Link } from "react-router-dom";
import Icon from "../icons";
import Logo from "./Logo";
import LanguageSwitcher from "./LanguageSwitcher";
import ThemeToggle from "./ThemeToggle";
import { logout } from "../../lib/auth";
import { getLanguage, t } from "../../lib/i18n";

export default function Header() {
  const language = getLanguage();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-slate-50/85 backdrop-blur-lg">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 lg:h-18 lg:px-6">
        <Link to="/" className="flex min-w-0 items-center gap-3 rounded-2xl">
          <Logo className="h-10 w-10 shrink-0" />
          <span className="truncate text-lg font-extrabold tracking-tight text-slate-900">Allergy Tracker</span>
        </Link>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <div className="hidden lg:block">
            <LanguageSwitcher />
          </div>
          <ThemeToggle />
          <Link
            to="/settings"
            className="grid h-11 w-11 place-items-center rounded-2xl text-slate-700 transition hover:bg-slate-100 lg:hidden"
            aria-label={t("nav.settings", language)}
          >
            <Icon name="settings" className="h-5 w-5" />
          </Link>
          <button
            type="button"
            onClick={logout}
            className="hidden min-h-11 items-center gap-2 rounded-2xl px-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 lg:inline-flex"
          >
            <Icon name="logout" className="h-5 w-5" />
            {t("nav.logout", language)}
          </button>
        </div>
      </div>
    </header>
  );
}
