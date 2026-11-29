import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "../components/icons";
import Logo from "../components/layout/Logo";
import NotificationChannels from "../components/notify/NotificationChannels";
import Button from "../components/ui/Button";
import Notice from "../components/ui/Notice";
import { api, getApiError } from "../lib/api";
import { getLanguage, getLocale, t, tf } from "../lib/i18n";
import { ALLERGEN_LABELS, ALLERGY_SYMPTOM_LABELS } from "../lib/statisticsContent";
import { MEDICATION_LABELS } from "../lib/symptomMonitoringContent";
import { todayISO } from "../lib/dates";

const STEPS = ["allergy", "season", "meds", "reminders"];

function Chip({ selected, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`min-h-11 rounded-full px-4 text-sm font-semibold transition first-letter:uppercase ${
        selected ? "bg-emerald-600 text-white" : "bg-white text-slate-800 shadow-sm hover:bg-slate-100"
      }`}
    >
      {selected && <Icon name="check" className="-ml-1 mr-1 inline h-4 w-4" strokeWidth={2.6} />}
      {children}
    </button>
  );
}

function toggle(list, value) {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

export default function Onboarding() {
  const language = getLanguage();
  const locale = getLocale(language);
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [dicts, setDicts] = useState({ allergens: [], symptoms: [], medications: [] });
  const [allergens, setAllergens] = useState([]);
  const [symptoms, setSymptoms] = useState([]);
  const [months, setMonths] = useState([]);
  const [medCode, setMedCode] = useState("");
  const [timesPerDay, setTimesPerDay] = useState(1);
  const [remind, setRemind] = useState(true);
  const [addedMeds, setAddedMeds] = useState([]);
  const [checkupTime, setCheckupTime] = useState("21:00");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/dict/allergens"), api.get("/dict/symptoms"), api.get("/dict/medications"), api.get("/me/allergy")])
      .then(([a, s, m, mine]) => {
        setDicts({
          allergens: a.data,
          symptoms: s.data,
          medications: m.data.filter((item) => item.form !== "injection"),
        });
        setAllergens(mine.data.allergen_codes || []);
        setSymptoms(mine.data.symptom_codes || []);
        setMonths(mine.data.active_months || []);
      })
      .catch((err) => setError(getApiError(err)));
  }, []);

  const label = (map, item) => map[item.code]?.[language] || map[item.name]?.[language] || item.name;

  async function addMedication() {
    if (!medCode) return;
    setBusy(true);
    setError("");
    try {
      const response = await api.post("/me/medications", {
        medication_code: medCode,
        times_per_day: timesPerDay,
        started_at: todayISO(),
      });
      if (remind) {
        await api.post(`/me/medications/${response.data.id}/reminders`, {});
      }
      setAddedMeds((current) => [...current, { code: medCode, timesPerDay }]);
      setMedCode("");
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusy(false);
    }
  }

  async function next() {
    setBusy(true);
    setError("");
    try {
      const current = STEPS[step];
      if (current === "allergy") {
        await api.put("/me/allergy", { allergen_codes: allergens, symptom_codes: symptoms });
      } else if (current === "season") {
        await api.put("/me/allergy", { active_months: months });
      } else if (current === "reminders") {
        await api.put("/me/notification-settings", { checkin_reminder_time: checkupTime || null });
        await api.post("/me/onboarding/complete");
        navigate("/checkup", { replace: true });
        return;
      }
      setStep((value) => value + 1);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusy(false);
    }
  }

  async function skipAll() {
    await api.post("/me/onboarding/complete").catch(() => {});
    navigate("/", { replace: true });
  }

  const current = STEPS[step];
  const monthNames = Array.from({ length: 12 }, (_, i) =>
    new Date(2024, i, 1).toLocaleDateString(locale, { month: "short" }).replace(".", "")
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-4 pb-6 pt-5">
        <div className="flex items-center justify-between">
          <Logo className="h-10 w-10" />
          <button type="button" onClick={skipAll} className="min-h-11 rounded-2xl px-3 text-sm font-semibold text-slate-500 hover:bg-slate-100">
            {t("onboarding.skip", language)}
          </button>
        </div>

        <div className="mt-6 grid grid-cols-4 gap-1.5" aria-hidden="true">
          {STEPS.map((name, index) => (
            <span key={name} className={`h-1.5 rounded-full ${index <= step ? "bg-emerald-600" : "bg-slate-200"}`} />
          ))}
        </div>
        <p className="mt-3 text-sm font-semibold text-slate-500">{tf("onboarding.step", { n: step + 1, total: STEPS.length }, language)}</p>

        <div key={current} className="mt-2 flex-1 animate-rise">
          {current === "allergy" && (
            <>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">{t("onboarding.allergyTitle", language)}</h1>
              <p className="mt-2 text-slate-500">{t("onboarding.allergyText", language)}</p>
              <h2 className="mt-6 font-bold text-slate-900">{t("onboarding.allergens", language)}</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {dicts.allergens.map((item) => (
                  <Chip key={item.code} selected={allergens.includes(item.code)} onClick={() => setAllergens((v) => toggle(v, item.code))}>
                    {label(ALLERGEN_LABELS, item)}
                  </Chip>
                ))}
              </div>
              <h2 className="mt-6 font-bold text-slate-900">{t("onboarding.symptoms", language)}</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {dicts.symptoms.map((item) => (
                  <Chip key={item.code} selected={symptoms.includes(item.code)} onClick={() => setSymptoms((v) => toggle(v, item.code))}>
                    {label(ALLERGY_SYMPTOM_LABELS, item)}
                  </Chip>
                ))}
              </div>
            </>
          )}

          {current === "season" && (
            <>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">{t("onboarding.seasonTitle", language)}</h1>
              <p className="mt-2 text-slate-500">{t("onboarding.seasonText", language)}</p>
              <div className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {monthNames.map((name, index) => {
                  const month = index + 1;
                  const selected = months.includes(month);
                  return (
                    <button
                      key={month}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setMonths((v) => toggle(v, month).sort((a, b) => a - b))}
                      className={`min-h-14 rounded-2xl text-base font-bold capitalize transition ${
                        selected ? "bg-emerald-600 text-white" : "bg-white text-slate-800 shadow-sm hover:bg-slate-100"
                      }`}
                    >
                      {name}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {current === "meds" && (
            <>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">{t("onboarding.medsTitle", language)}</h1>
              <p className="mt-2 text-slate-500">{t("onboarding.medsText", language)}</p>

              {addedMeds.length > 0 && (
                <ul className="mt-5 space-y-2">
                  {addedMeds.map((med, index) => (
                    <li key={index} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm">
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-600 text-white">
                        <Icon name="check" className="h-5 w-5" strokeWidth={2.6} />
                      </span>
                      <span className="font-semibold text-slate-900">
                        {MEDICATION_LABELS[med.code]?.[language] || med.code}
                      </span>
                      <span className="text-sm text-slate-500">× {med.timesPerDay}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-5 space-y-4 rounded-3xl bg-white p-4 shadow-sm">
                <label className="block">
                  <span className="text-sm font-semibold text-slate-700">{t("onboarding.medication", language)}</span>
                  <select
                    value={medCode}
                    onChange={(event) => setMedCode(event.target.value)}
                    className="mt-1.5 min-h-11 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900"
                  >
                    <option value="">{t("onboarding.choose", language)}</option>
                    {dicts.medications.map((item) => (
                      <option key={item.code} value={item.code}>
                        {MEDICATION_LABELS[item.code]?.[language] || item.name}
                      </option>
                    ))}
                  </select>
                </label>
                <div>
                  <span className="text-sm font-semibold text-slate-700">{t("onboarding.timesPerDay", language)}</span>
                  <div className="mt-1.5 grid grid-cols-4 gap-2">
                    {[1, 2, 3, 4].map((n) => (
                      <button
                        key={n}
                        type="button"
                        aria-pressed={timesPerDay === n}
                        onClick={() => setTimesPerDay(n)}
                        className={`min-h-11 rounded-2xl text-base font-bold ${timesPerDay === n ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"}`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                  <input type="checkbox" checked={remind} onChange={(e) => setRemind(e.target.checked)} className="h-5 w-5 accent-[var(--c-acc-600)]" />
                  {t("onboarding.remindMe", language)}
                </label>
                <Button variant="soft" onClick={addMedication} disabled={!medCode || busy} className="w-full">
                  <Icon name="plus" className="h-4 w-4" />
                  {t("common2.add", language)}
                </Button>
              </div>
            </>
          )}

          {current === "reminders" && (
            <>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">{t("onboarding.remindersTitle", language)}</h1>
              <p className="mt-2 text-slate-500">{t("onboarding.remindersText", language)}</p>
              <div className="mt-5">
                <NotificationChannels />
              </div>
              <label className="mt-4 flex items-center justify-between gap-3 rounded-3xl bg-white p-4 shadow-sm">
                <span className="font-semibold text-slate-900">{t("onboarding.checkupTime", language)}</span>
                <input
                  type="time"
                  value={checkupTime}
                  onChange={(event) => setCheckupTime(event.target.value)}
                  className="min-h-11 rounded-2xl border border-slate-200 bg-white px-3 text-base font-semibold text-slate-900"
                />
              </label>
            </>
          )}
        </div>

        <Notice tone="error" className="mt-4">{error}</Notice>

        <div className="mt-6 flex gap-3">
          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep((value) => value - 1)}
              aria-label={t("checkup.back", language)}
              className="grid min-h-14 w-14 place-items-center rounded-2xl bg-white text-slate-800 shadow-sm"
            >
              <Icon name="chevronLeft" className="h-6 w-6" />
            </button>
          )}
          <button
            type="button"
            onClick={next}
            disabled={busy}
            className="flex min-h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 text-base font-bold text-white disabled:opacity-60"
          >
            {current === "reminders"
              ? t("onboarding.startFirstCheckup", language)
              : current === "meds" && addedMeds.length === 0
                ? t("onboarding.noMeds", language)
                : t("onboarding.next", language)}
            <Icon name="arrowRight" className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
