import { Link } from "react-router-dom";
import Logo from "../components/layout/Logo";
import LanguageSwitcher from "../components/layout/LanguageSwitcher";
import ThemeToggle from "../components/layout/ThemeToggle";
import { CONTACT_EMAIL, LEGAL, UPDATED_AT } from "../lib/legalContent";
import { getLanguage, getLocale } from "../lib/i18n";

/** Публичная страница: политика конфиденциальности или условия использования. */
export default function Legal({ type }) {
  const language = getLanguage();
  const content = LEGAL[type][language] || LEGAL[type].ru;
  const other = type === "privacy" ? "terms" : "privacy";
  const otherTitle = (LEGAL[other][language] || LEGAL[other].ru).title;
  const updated = new Date(`${UPDATED_AT}T00:00:00`).toLocaleDateString(getLocale(language), {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-4 py-5">
        <Link to="/" className="flex items-center gap-2">
          <Logo className="h-10 w-10" />
          <span className="text-lg font-extrabold tracking-tight text-slate-900">Allergy Tracker</span>
        </Link>
        <div className="flex items-center gap-1">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pb-16">
        <article className="rounded-[1.75rem] border border-slate-200/70 bg-white p-6 shadow-sm sm:p-10">
          <h1 className="text-[1.6rem] font-extrabold leading-tight tracking-tight text-slate-900 [overflow-wrap:anywhere] sm:text-4xl">{content.title}</h1>
          <p className="mt-2 text-sm text-slate-500">
            {content.updated}: {updated}
          </p>
          <p className="mt-6 text-base leading-7 text-slate-700">{content.intro}</p>

          {content.sections.map((section) => (
            <section key={section.title} className="mt-8">
              <h2 className="text-xl font-bold text-slate-900">{section.title}</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-7 text-slate-700 marker:text-emerald-600">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}

          <section className="mt-8 rounded-2xl bg-slate-100 p-5">
            <h2 className="font-bold text-slate-900">{content.contact}</h2>
            <a href={`mailto:${CONTACT_EMAIL}`} className="mt-1 inline-block font-semibold text-emerald-700 hover:underline">
              {CONTACT_EMAIL}
            </a>
          </section>
        </article>

        <p className="mt-6 text-center text-sm">
          <Link to={`/${other}`} className="font-semibold text-emerald-700 hover:underline">
            {otherTitle}
          </Link>
        </p>
      </main>
    </div>
  );
}
