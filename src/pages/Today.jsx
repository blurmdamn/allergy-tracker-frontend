import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/icons";
import Notice from "../components/ui/Notice";
import { api, getApiError } from "../lib/api";
import { getLanguage, getLocale, t, tf } from "../lib/i18n";
import { getSeverityLabel } from "../lib/format";
import { parseLocalDate, SEVERITY_BG, todayISO } from "../lib/dates";

function greetingKey(hour) {
  if (hour < 5) return "today.night";
  if (hour < 12) return "today.morning";
  if (hour < 18) return "today.day";
  return "today.evening";
}

function dosesFor(med) {
  return med.reminder_times.length || med.times_per_day || 1;
}

function ProgressRing({ done, total, label }) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const progress = total ? Math.min(done / total, 1) : 0;

  return (
    <div className="relative h-28 w-28 shrink-0">
      <svg viewBox="0 0 112 112" className="h-28 w-28 -rotate-90" role="img" aria-label={label}>
        <circle cx="56" cy="56" r={radius} fill="none" stroke="currentColor" strokeOpacity="0.22" strokeWidth="11" />
        <circle
          cx="56"
          cy="56"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={`${progress * circumference} ${circumference}`}
          className="transition-[stroke-dasharray] duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-extrabold tracking-tight">
          {done}/{total}
        </span>
      </div>
    </div>
  );
}

function HeroCard({ dashboard, tasksDone, tasksTotal, language }) {
  const checkin = dashboard.today_checkin;

  return (
    <section className="relative overflow-hidden rounded-[1.75rem] bg-emerald-600 p-5 text-white shadow-sm sm:p-6">
      <div aria-hidden="true" className="absolute -right-10 -top-12 h-44 w-44 rounded-full bg-white/10" />
      <div aria-hidden="true" className="absolute right-5 top-5 h-9 w-9 rounded-full bg-second" />

      <div className="relative flex items-center gap-5">
        <ProgressRing
          done={tasksDone}
          total={tasksTotal}
          label={tf("today.tasksDone", { done: tasksDone, total: tasksTotal }, language)}
        />
        <div className="min-w-0 pr-8">
          <p className="text-sm font-semibold opacity-85">{t("today.tasks", language)}</p>
          {checkin.filled ? (
            <>
              <h2 className="mt-1 text-2xl font-extrabold leading-tight tracking-tight">{t("today.checkupDone", language)}</h2>
              <p className="mt-1 text-sm opacity-90">
                {t("today.dayScore", language)}: <b>{checkin.day_total_score}</b> · {getSeverityLabel(checkin.severity_level, language)}
              </p>
            </>
          ) : (
            <>
              <h2 className="mt-1 text-2xl font-extrabold leading-tight tracking-tight">{t("today.checkupTitle", language)}</h2>
              <p className="mt-1 text-sm opacity-90">{t("today.checkupSubtitle", language)}</p>
            </>
          )}
        </div>
      </div>

      <Link
        to="/checkup"
        className={`relative mt-5 flex min-h-14 items-center justify-center gap-2 rounded-2xl text-base font-bold transition active:scale-[0.99] ${
          checkin.filled ? "bg-white/15 text-white hover:bg-white/25" : "bg-white text-emerald-700 hover:opacity-95"
        }`}
      >
        {checkin.filled ? t("today.editCheckup", language) : t("today.startCheckup", language)}
        <Icon name="arrowRight" className="h-5 w-5" />
      </Link>
    </section>
  );
}

function WeekCard({ week, streak, severeDays, language }) {
  const locale = getLocale(language);
  const filled = week.filter((day) => day.filled);
  const average = filled.length
    ? (filled.reduce((sum, day) => sum + (day.symptom_total_score || 0), 0) / filled.length).toFixed(1)
    : null;

  return (
    <section className="rounded-[1.75rem] border border-slate-200/70 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">{t("today.week", language)}</h2>
          <p className="text-sm text-slate-500">
            {average === null ? t("today.noWeekData", language) : tf("today.weekAvg", { value: average }, language)}
          </p>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-second-soft px-3 py-1.5 text-sm font-bold text-slate-900">
          <Icon name="flame" className="h-4 w-4 text-second" />
          {streak}
          <span className="sr-only">{t("today.streakDays", language)}</span>
        </div>
      </div>

      <Link to="/calendar" className="mt-4 grid grid-cols-7 gap-1.5" aria-label={t("nav.calendar", language)}>
        {week.map((day, index) => {
          const date = parseLocalDate(day.date);
          const isToday = index === week.length - 1;
          return (
            <div
              key={day.date}
              className={`flex flex-col items-center gap-1.5 rounded-2xl py-2.5 ${
                isToday ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-900"
              }`}
            >
              <span className={`text-[11px] font-medium capitalize ${isToday ? "opacity-85" : "text-slate-500"}`}>
                {date.toLocaleDateString(locale, { weekday: "short" }).replace(".", "")}
              </span>
              <span className="text-base font-extrabold">{date.getDate()}</span>
              <span
                className={`h-2 w-2 rounded-full ${
                  day.filled ? SEVERITY_BG[day.severity_level] || "bg-sev-none" : isToday ? "border-2 border-current" : "bg-slate-300"
                }`}
                title={day.filled ? getSeverityLabel(day.severity_level, language) : undefined}
              />
            </div>
          );
        })}
      </Link>

      {severeDays > 0 && (
        <p className="mt-3 text-sm text-slate-500">
          <b className="text-slate-900">{severeDays}</b> {t("today.severeDays", language)}
        </p>
      )}
    </section>
  );
}

function MedsCard({ meds, onTake, busyId, language }) {
  const locale = getLocale(language);

  return (
    <section className="rounded-[1.75rem] border border-slate-200/70 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">{t("today.medsToday", language)}</h2>
        <Link to="/medications" className="text-sm font-semibold text-emerald-700 hover:underline">
          {meds.length ? t("nav.treatment", language) : t("today.addMeds", language)}
        </Link>
      </div>

      {meds.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">{t("today.noMedsToday", language)}</p>
      ) : (
        <ul className="mt-3 divide-y divide-slate-100">
          {meds.flatMap((med) => {
            const doses = dosesFor(med);
            return Array.from({ length: doses }, (_, index) => {
              const taken = index < med.taken_today;
              const nextToTake = index === med.taken_today;
              const time = med.reminder_times[index];
              const lastTaken =
                taken && index === med.taken_today - 1 && med.last_taken_at
                  ? new Date(med.last_taken_at).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })
                  : null;

              return (
                <li key={`${med.patient_medication_id}-${index}`} className="flex items-center gap-3 py-3">
                  <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${
                      taken ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <Icon name={taken ? "check" : "pill"} className="h-5 w-5" strokeWidth={taken ? 2.6 : 2} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-slate-900">
                      {med.medication_name}
                      {med.dose_text ? <span className="font-normal text-slate-500"> · {med.dose_text}</span> : null}
                    </p>
                    <p className="text-sm text-slate-500">
                      {time || "—"}
                      {lastTaken ? ` · ${tf("today.takenAt", { time: lastTaken }, language)}` : ""}
                    </p>
                  </div>
                  {taken ? (
                    <span className="text-sm font-semibold text-emerald-700">{t("today.taken", language)}</span>
                  ) : nextToTake ? (
                    <button
                      type="button"
                      disabled={busyId === med.patient_medication_id}
                      onClick={() => onTake(med)}
                      className="min-h-11 rounded-2xl border-2 border-emerald-600 px-4 text-sm font-bold text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-60"
                    >
                      {t("today.take", language)}
                    </button>
                  ) : null}
                </li>
              );
            });
          })}
        </ul>
      )}
    </section>
  );
}

function AsitCard({ event, language }) {
  const locale = getLocale(language);
  const date = parseLocalDate(event.planned_date);
  const days = Math.round((date - parseLocalDate(todayISO())) / 86400000);
  const when =
    days <= 0 ? t("today.todayLabel", language) : days === 1 ? t("today.tomorrow", language) : tf("today.inDays", { n: days }, language);

  return (
    <Link
      to="/asit-schedule"
      className="flex items-center gap-4 rounded-[1.75rem] bg-second-soft p-5 transition hover:opacity-95"
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-second text-on-second">
        <Icon name="syringe" className="h-6 w-6" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-bold text-slate-900">{t("today.nextAsit", language)}</p>
        <p className="text-sm text-slate-600">
          {date.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" })}
          {event.dose_value ? ` · ${event.dose_value}` : ""}
        </p>
      </div>
      <span className="shrink-0 text-lg font-extrabold text-slate-900">{when}</span>
    </Link>
  );
}

function RemindersNudge({ language }) {
  return (
    <section className="flex flex-col gap-3 rounded-[1.75rem] border-2 border-dashed border-slate-300 p-5 sm:flex-row sm:items-center">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
        <Icon name="bell" className="h-6 w-6" />
      </span>
      <div className="flex-1">
        <p className="font-bold text-slate-900">{t("today.setupReminders", language)}</p>
        <p className="text-sm text-slate-500">{t("today.setupRemindersText", language)}</p>
      </div>
      <Link
        to="/reminders"
        className="inline-flex min-h-11 items-center justify-center rounded-2xl bg-slate-900 px-5 text-sm font-bold text-white"
      >
        {t("today.setupRemindersButton", language)}
      </Link>
    </section>
  );
}

function Skeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <div className="h-8 w-48 animate-pulse rounded-xl bg-slate-200" />
      <div className="h-56 animate-pulse rounded-[1.75rem] bg-slate-200" />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="h-44 animate-pulse rounded-[1.75rem] bg-slate-200" />
        <div className="h-44 animate-pulse rounded-[1.75rem] bg-slate-200" />
      </div>
    </div>
  );
}

export default function Today() {
  const language = getLanguage();
  const locale = getLocale(language);
  const [dashboard, setDashboard] = useState(null);
  const [channels, setChannels] = useState(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    try {
      setError("");
      const [dashboardRes, settingsRes] = await Promise.all([
        api.get("/me/dashboard"),
        api.get("/me/notification-settings").catch(() => null),
      ]);
      setDashboard(dashboardRes.data);
      setChannels(settingsRes?.data || null);
    } catch (err) {
      setError(getApiError(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function takeMedication(med) {
    setBusyId(med.patient_medication_id);
    try {
      await api.post(`/me/medications/${med.patient_medication_id}/logs`, {
        intake_date: new Date().toISOString(),
        dose_taken: 1,
      });
      await load();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusyId(null);
    }
  }

  const tasks = useMemo(() => {
    if (!dashboard) return { done: 0, total: 1 };
    const meds = dashboard.medications_today || [];
    const total = 1 + meds.reduce((sum, med) => sum + dosesFor(med), 0);
    const done =
      (dashboard.today_checkin.filled ? 1 : 0) +
      meds.reduce((sum, med) => sum + Math.min(med.taken_today, dosesFor(med)), 0);
    return { done, total };
  }, [dashboard]);

  if (error && !dashboard) {
    return (
      <div className="space-y-3">
        <Notice tone="error">{error}</Notice>
        <button type="button" onClick={load} className="min-h-11 rounded-2xl bg-slate-900 px-5 text-sm font-bold text-white">
          {t("common2.retry", language)}
        </button>
      </div>
    );
  }

  if (!dashboard) return <Skeleton />;

  const now = new Date();
  const noChannels = channels && !channels.telegram_linked && channels.push_devices === 0;

  return (
    <div className="space-y-5">
      <header>
        <p className="text-sm font-semibold text-slate-500 first-letter:uppercase">
          {now.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" })}
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {t(greetingKey(now.getHours()), language)}
        </h1>
      </header>

      <Notice tone="error">{error}</Notice>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <HeroCard dashboard={dashboard} tasksDone={tasks.done} tasksTotal={tasks.total} language={language} />
        <WeekCard
          week={dashboard.week || []}
          streak={dashboard.streak}
          severeDays={dashboard.severe_days_last_7}
          language={language}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <MedsCard meds={dashboard.medications_today || []} onTake={takeMedication} busyId={busyId} language={language} />
        <div className="space-y-5">
          {dashboard.next_asit_event && <AsitCard event={dashboard.next_asit_event} language={language} />}
          {noChannels && <RemindersNudge language={language} />}
        </div>
      </div>
    </div>
  );
}
