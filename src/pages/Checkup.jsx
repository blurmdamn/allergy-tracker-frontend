import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Icon from "../components/icons";
import Notice from "../components/ui/Notice";
import { api, getApiError } from "../lib/api";
import { getLanguage, getLocale, t, tf } from "../lib/i18n";
import { getSeverityLabel } from "../lib/format";
import { parseLocalDate, SEVERITY_BG, todayISO } from "../lib/dates";
import {
  IMPACT_QUESTION_CODES,
  MEDICATION_LABELS,
  QUESTION_HELP_TEXT,
  QUESTION_LABELS,
  TRIGGER_OPTIONS,
} from "../lib/symptomMonitoringContent";

const SECTION_BY_DOMAIN = {
  nasal: "checkup.sectionNose",
  ocular: "checkup.sectionEyes",
  wellbeing: "checkup.sectionWellbeing",
  activity: "checkup.sectionWellbeing",
  sleep: "checkup.sectionWellbeing",
  trigger: "checkup.sectionTriggers",
  medication: "checkup.sectionMeds",
  note: "checkup.sectionNote",
};

const AUTO_ADVANCE_MS = 260;

function questionTitle(question, language) {
  return QUESTION_LABELS[question.code]?.[language] || QUESTION_LABELS[question.code]?.ru || question.text;
}

/** Шаги: по вопросу на шаг; приём лекарств — один шаг со списком препаратов. */
function buildSteps(questions, activeMeds) {
  const steps = [];
  for (const question of questions) {
    if (question.code === "meds_taken_today") {
      steps.push({ kind: activeMeds.length ? "meds" : "boolean", question });
    } else if (question.answer_type === "scale_0_3") {
      steps.push({ kind: "scale", question });
    } else if (question.answer_type === "boolean") {
      steps.push({ kind: "boolean", question });
    } else if (question.answer_type === "single_choice") {
      steps.push({ kind: "choice", question });
    } else if (question.answer_type === "text") {
      steps.push({ kind: "text", question });
    }
  }
  return steps;
}

function OptionTile({ selected, onClick, big, label, hint }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={`flex min-h-32 flex-col justify-between rounded-3xl p-4 text-left transition active:scale-[0.98] sm:min-h-36 ${
        selected ? "animate-pop bg-emerald-600 text-white shadow-md" : "bg-white text-slate-900 shadow-sm hover:bg-slate-100"
      }`}
    >
      <span className="flex items-start justify-between">
        <span className={`text-5xl font-extrabold leading-none tracking-tight ${selected ? "" : "text-slate-300"}`}>{big}</span>
        {selected && <Icon name="check" className="h-6 w-6" strokeWidth={2.8} />}
      </span>
      <span className="flex flex-col">
        <span className="text-base font-bold">{label}</span>
        {hint && <span className={`text-sm ${selected ? "opacity-85" : "text-slate-500"}`}>{hint}</span>}
      </span>
    </button>
  );
}

function ScaleStep({ question, value, onAnswer, language }) {
  const impact = IMPACT_QUESTION_CODES.has(question.code);
  return (
    <div role="radiogroup" aria-label={questionTitle(question, language)} className="grid grid-cols-2 gap-3">
      {[0, 1, 2, 3].map((level) => (
        <OptionTile
          key={level}
          selected={value === level}
          onClick={() => onAnswer(level)}
          big={level}
          label={t(impact ? `checkup.impact${level}` : `checkup.level${level}`, language)}
          hint={impact ? null : t(`checkup.hint${level}`, language)}
        />
      ))}
    </div>
  );
}

function BooleanStep({ value, onAnswer, language }) {
  return (
    <div role="radiogroup" className="grid grid-cols-2 gap-3">
      <OptionTile selected={value === true} onClick={() => onAnswer(true)} big={<Icon name="check" className="h-10 w-10" />} label={t("checkup.yes", language)} />
      <OptionTile selected={value === false} onClick={() => onAnswer(false)} big={<Icon name="x" className="h-10 w-10" />} label={t("checkup.no", language)} />
    </div>
  );
}

function ChoiceStep({ value, onAnswer, language }) {
  return (
    <div role="radiogroup" className="flex flex-wrap gap-2">
      {TRIGGER_OPTIONS.map((option) => {
        const selected = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onAnswer(selected ? "" : option.value)}
            className={`min-h-12 rounded-full px-5 text-base font-semibold transition ${
              selected ? "bg-emerald-600 text-white" : "bg-white text-slate-800 shadow-sm hover:bg-slate-100"
            }`}
          >
            {option[language] || option.ru}
          </button>
        );
      })}
    </div>
  );
}

function MedsStep({ meds, selected, onToggle, language }) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-500">{t("checkup.medsHint", language)}</p>
      {meds.map((med) => {
        const checked = Boolean(selected[med.id]);
        const name = MEDICATION_LABELS[med.medication_code]?.[language] || med.medication_code;
        return (
          <button
            key={med.id}
            type="button"
            role="checkbox"
            aria-checked={checked}
            onClick={() => onToggle(med.id)}
            className={`flex min-h-16 w-full items-center gap-4 rounded-3xl px-4 text-left transition ${
              checked ? "bg-emerald-600 text-white" : "bg-white text-slate-900 shadow-sm hover:bg-slate-100"
            }`}
          >
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl ${checked ? "bg-white/20" : "bg-slate-100 text-slate-500"}`}>
              <Icon name={checked ? "check" : "pill"} className="h-5 w-5" strokeWidth={checked ? 2.8 : 2} />
            </span>
            <span className="flex-1">
              <span className="block font-bold">{name}</span>
              {med.dose_text && <span className={`text-sm ${checked ? "opacity-85" : "text-slate-500"}`}>{med.dose_text}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function DoneScreen({ result, date, language }) {
  const locale = getLocale(language);
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 py-10 text-center">
      <span className="grid h-24 w-24 animate-pop place-items-center rounded-full bg-emerald-600 text-white">
        <Icon name="check" className="h-12 w-12" strokeWidth={2.8} />
      </span>
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">{t("checkup.doneTitle", language)}</h1>
        <p className="mt-2 text-slate-500">
          {tf("checkup.doneText", { date: parseLocalDate(date).toLocaleDateString(locale, { day: "numeric", month: "long" }) }, language)}
        </p>
      </div>
      <div className="flex w-full max-w-xs items-center justify-between rounded-3xl bg-white p-5 shadow-sm">
        <div className="text-left">
          <p className="text-sm text-slate-500">{t("checkup.totalScore", language)}</p>
          <p className="text-4xl font-extrabold tracking-tight text-slate-900">{result.day_total_score}</p>
        </div>
        <span className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-800">
          <span className={`h-2.5 w-2.5 rounded-full ${SEVERITY_BG[result.severity_level] || "bg-sev-none"}`} />
          {getSeverityLabel(result.severity_level, language)}
        </span>
      </div>
      <div className="flex w-full max-w-xs flex-col gap-2">
        <Link to="/" className="flex min-h-14 items-center justify-center rounded-2xl bg-emerald-600 text-base font-bold text-white">
          {t("checkup.toToday", language)}
        </Link>
        <Link to="/results" className="flex min-h-12 items-center justify-center rounded-2xl text-sm font-semibold text-slate-700 hover:bg-slate-100">
          {t("nav.report", language)}
        </Link>
      </div>
    </div>
  );
}

export default function Checkup() {
  const language = getLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const date = searchParams.get("date") || todayISO();

  const [questions, setQuestions] = useState(null);
  const [activeMeds, setActiveMeds] = useState([]);
  const [answers, setAnswers] = useState({});
  const [medsSelected, setMedsSelected] = useState({});
  const [index, setIndex] = useState(0);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const advanceTimer = useRef(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [questionsRes, medsRes, existingRes] = await Promise.all([
          api.get("/me/checkins/questions"),
          api.get("/me/medications"),
          api.get(`/me/checkins/${date}`).catch(() => null),
        ]);
        if (cancelled) return;

        setQuestions(questionsRes.data);
        setActiveMeds(medsRes.data.filter((med) => med.is_active));

        // уже заполненный чекап — подставляем ответы для правки
        const existing = existingRes?.data;
        if (existing) {
          const restored = {};
          for (const answer of existing.answers) {
            restored[answer.question_code] =
              answer.score_value ?? answer.bool_value ?? answer.choice_value ?? answer.text_value ?? undefined;
          }
          setAnswers(restored);
          setMedsSelected(Object.fromEntries(existing.medication_usage.map((u) => [u.patient_medication_id, true])));
        }
      } catch (err) {
        if (!cancelled) setError(getApiError(err, t("checkup.loadError", language)));
      }
    })();
    return () => {
      cancelled = true;
      clearTimeout(advanceTimer.current);
    };
  }, [date, language]);

  const steps = useMemo(() => (questions ? buildSteps(questions, activeMeds) : []), [questions, activeMeds]);
  const step = steps[index];
  const isLast = index === steps.length - 1;

  const save = useCallback(async () => {
    setSaving(true);
    setError("");
    try {
      const medsTaken = activeMeds.length ? Object.values(medsSelected).some(Boolean) : Boolean(answers.meds_taken_today);
      const payloadAnswers = [];

      for (const question of questions) {
        const value = question.code === "meds_taken_today" ? medsTaken : answers[question.code];
        if (question.answer_type === "scale_0_3") {
          payloadAnswers.push({ question_code: question.code, score_value: Number(value ?? 0) });
        } else if (question.answer_type === "boolean") {
          payloadAnswers.push({ question_code: question.code, bool_value: Boolean(value) });
        } else if (question.answer_type === "single_choice" && value) {
          payloadAnswers.push({ question_code: question.code, choice_value: value });
        } else if (question.answer_type === "text" && value) {
          payloadAnswers.push({ question_code: question.code, text_value: value });
        }
      }

      const medicationUsage = activeMeds
        .filter((med) => medsSelected[med.id])
        .map((med) => ({ patient_medication_id: med.id, times_taken: 1 }));

      const response = await api.put(`/me/checkins/${date}`, {
        answers: payloadAnswers,
        medication_usage: medicationUsage,
      });
      setResult(response.data);
    } catch (err) {
      setError(getApiError(err, t("checkup.saveError", language)));
    } finally {
      setSaving(false);
    }
  }, [activeMeds, answers, date, language, medsSelected, questions]);

  const goNext = useCallback(() => {
    clearTimeout(advanceTimer.current);
    if (isLast) save();
    else setIndex((current) => Math.min(current + 1, steps.length - 1));
  }, [isLast, save, steps.length]);

  const goBack = useCallback(() => {
    clearTimeout(advanceTimer.current);
    if (index === 0) navigate("/");
    else setIndex((current) => current - 1);
  }, [index, navigate]);

  function answer(value) {
    setAnswers((current) => ({ ...current, [step.question.code]: value }));
    if (step.kind === "scale" || step.kind === "boolean") {
      clearTimeout(advanceTimer.current);
      if (!isLast) advanceTimer.current = setTimeout(goNext, AUTO_ADVANCE_MS);
    }
  }

  // клавиши 0–3 / стрелки на компьютере
  useEffect(() => {
    if (!step || result) return undefined;
    const onKey = (event) => {
      if (event.target.tagName === "TEXTAREA") return;
      if (step.kind === "scale" && ["0", "1", "2", "3"].includes(event.key)) answer(Number(event.key));
      if (event.key === "ArrowRight" || event.key === "Enter") goNext();
      if (event.key === "ArrowLeft") goBack();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const shell = (children) => (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto flex min-h-screen w-full max-w-lg flex-col px-4 pb-6 pt-4 sm:pt-8">{children}</div>
    </div>
  );

  if (result) return shell(<DoneScreen result={result} date={date} language={language} />);

  if (!questions) {
    return shell(
      error ? (
        <div className="space-y-3 pt-10">
          <Notice tone="error">{error}</Notice>
          <Link to="/" className="inline-flex min-h-11 items-center rounded-2xl bg-slate-900 px-5 text-sm font-bold text-white">
            {t("checkup.toToday", language)}
          </Link>
        </div>
      ) : (
        <div className="space-y-4 pt-10" aria-busy="true">
          <div className="h-2 animate-pulse rounded-full bg-slate-200" />
          <div className="h-12 w-2/3 animate-pulse rounded-2xl bg-slate-200" />
          <div className="grid grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((n) => (
              <div key={n} className="h-36 animate-pulse rounded-3xl bg-slate-200" />
            ))}
          </div>
        </div>
      )
    );
  }

  const SYMPTOM_DOMAINS = ["nasal", "ocular"];
  const symptomStep = step.kind === "scale" && SYMPTOM_DOMAINS.includes(step.question.domain);
  const anySymptomAnswered = steps.some(
    (s) => SYMPTOM_DOMAINS.includes(s.question.domain) && answers[s.question.code] > 0
  );

  // хороший день: все симптомы = 0 и сразу к вопросам о самочувствии
  function noSymptoms() {
    clearTimeout(advanceTimer.current);
    const zeros = {};
    steps.forEach((s) => {
      if (SYMPTOM_DOMAINS.includes(s.question.domain)) zeros[s.question.code] = 0;
    });
    setAnswers((current) => ({ ...current, ...zeros }));
    const nextIndex = steps.findIndex((s) => !SYMPTOM_DOMAINS.includes(s.question.domain));
    setIndex(nextIndex === -1 ? steps.length - 1 : nextIndex);
  }

  const value = answers[step.question.code];
  const help = QUESTION_HELP_TEXT[step.question.code]?.[language];
  const answered =
    step.kind === "meds" || step.kind === "text" || step.kind === "choice" || value !== undefined;

  return shell(
    <>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate("/")}
          aria-label={t("checkup.close", language)}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-slate-800 shadow-sm"
        >
          <Icon name="x" className="h-5 w-5" />
        </button>
        <div
          className="grid flex-1 gap-1"
          style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={steps.length}
          aria-valuenow={index + 1}
          aria-label={tf("checkup.questionOf", { n: index + 1, total: steps.length }, language)}
        >
          {steps.map((s, i) => (
            <span
              key={s.question.code}
              className={`h-1.5 rounded-full transition-colors ${i < index ? "bg-emerald-600" : i === index ? "bg-slate-900" : "bg-slate-200"}`}
            />
          ))}
        </div>
      </div>

      <div key={index} className="flex flex-1 animate-rise flex-col">
        <div className="pb-6 pt-8">
          <p className="text-xs font-bold uppercase tracking-widest text-second">
            {t(SECTION_BY_DOMAIN[step.question.domain] || "checkup.title", language)} ·{" "}
            {tf("checkup.questionOf", { n: index + 1, total: steps.length }, language)}
          </p>
          <h1 className="mt-3 text-[2rem] font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-4xl">
            {step.kind === "meds" ? t("checkup.medsQuestion", language) : questionTitle(step.question, language)}
          </h1>
          {help && <p className="mt-3 text-base text-slate-500">{help}</p>}
        </div>

        {step.kind === "scale" && <ScaleStep question={step.question} value={value} onAnswer={answer} language={language} />}
        {step.kind === "boolean" && <BooleanStep value={value} onAnswer={answer} language={language} />}
        {step.kind === "choice" && <ChoiceStep value={value} onAnswer={answer} language={language} />}
        {step.kind === "meds" && (
          <MedsStep
            meds={activeMeds}
            selected={medsSelected}
            onToggle={(id) => setMedsSelected((current) => ({ ...current, [id]: !current[id] }))}
            language={language}
          />
        )}
        {step.kind === "text" && (
          <label className="block">
            <span className="sr-only">{questionTitle(step.question, language)}</span>
            <textarea
              value={value || ""}
              onChange={(event) => setAnswers((current) => ({ ...current, [step.question.code]: event.target.value }))}
              rows={5}
              maxLength={2000}
              placeholder={t("checkup.notePlaceholder", language)}
              className="w-full rounded-3xl border border-slate-200 bg-white p-4 text-base text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-600/15"
            />
            <span className="mt-1 block text-sm text-slate-500">{t("checkup.noteOptional", language)}</span>
          </label>
        )}

        {symptomStep && !anySymptomAnswered && (
          <button
            type="button"
            onClick={noSymptoms}
            className="mt-4 flex min-h-14 w-full items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-slate-300 text-base font-bold text-slate-800 transition hover:bg-white"
          >
            <Icon name="sparkle" className="h-5 w-5 text-second" />
            {t("checkup.noSymptoms", language)}
          </button>
        )}

        {step.kind === "scale" && !isLast && (
          <p className="mt-5 text-center text-sm text-slate-500">{t("checkup.autoAdvance", language)}</p>
        )}
      </div>

      <Notice tone="error" className="mb-3">{error}</Notice>

      <div className="sticky bottom-0 -mx-4 mt-6 flex gap-3 bg-slate-50/90 px-4 pb-2 pt-3 backdrop-blur">
        <button
          type="button"
          onClick={goBack}
          className="grid min-h-14 w-14 place-items-center rounded-2xl bg-white text-slate-800 shadow-sm"
          aria-label={t("checkup.back", language)}
        >
          <Icon name="chevronLeft" className="h-6 w-6" />
        </button>
        <button
          type="button"
          onClick={goNext}
          disabled={saving}
          className="flex min-h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 text-base font-bold text-white transition active:scale-[0.99] disabled:opacity-60"
        >
          {saving
            ? t("checkup.saving", language)
            : isLast
              ? t("checkup.finish", language)
              : answered
                ? t("checkup.next", language)
                : t("checkup.skip", language)}
          {!saving && <Icon name={isLast ? "check" : "arrowRight"} className="h-5 w-5" />}
        </button>
      </div>
    </>
  );
}
