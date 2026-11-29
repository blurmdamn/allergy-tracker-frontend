import Logo from "../layout/Logo";
import LanguageSwitcher from "../layout/LanguageSwitcher";
import ThemeToggle from "../layout/ThemeToggle";
import Icon from "../icons";
import { getLanguage, t } from "../../lib/i18n";
import LegalLinks from "../LegalLinks";

const FEATURES = [
  { icon: "diary", key: "nav.checkup" },
  { icon: "pill", key: "nav.treatment" },
  { icon: "bell", key: "nav.reminders" },
  { icon: "chart", key: "nav.report" },
];

/** Общий экран входа/регистрации: слева бренд (на компьютере), справа форма. */
export default function AuthShell({ title, subtitle, children }) {
  const language = getLanguage();

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <aside className="relative hidden overflow-hidden bg-emerald-600 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden="true" className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10" />
        <div aria-hidden="true" className="absolute bottom-24 right-16 h-40 w-40 rounded-full bg-second" />
        <div aria-hidden="true" className="absolute -bottom-20 left-10 h-64 w-64 rounded-full bg-white/10" />

        <div className="relative flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15">
            <Logo className="h-9 w-9" />
          </span>
          <span className="text-xl font-extrabold tracking-tight">Allergy Tracker</span>
        </div>

        <div className="relative max-w-md">
          <h2 className="text-5xl font-extrabold leading-[1.05] tracking-tight">{t("auth.welcomeTitle", language)}</h2>
          <p className="mt-4 text-lg opacity-90">{t("auth.welcomeText", language)}</p>
          <ul className="mt-8 grid grid-cols-2 gap-3">
            {FEATURES.map((feature) => (
              <li key={feature.key} className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 font-semibold">
                <Icon name={feature.icon} className="h-5 w-5" />
                {t(feature.key, language)}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm opacity-75">© Allergy Tracker</p>
      </aside>

      <main className="flex min-h-screen flex-col px-4 py-5 sm:px-8">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 lg:invisible">
            <Logo className="h-10 w-10" />
            <span className="text-lg font-extrabold tracking-tight text-slate-900">Allergy Tracker</span>
          </span>
          <div className="flex items-center gap-1">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10 animate-rise">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{title}</h1>
          {subtitle && <p className="mt-2 text-slate-500">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>

        <LegalLinks className="pb-2" />
      </main>
    </div>
  );
}
