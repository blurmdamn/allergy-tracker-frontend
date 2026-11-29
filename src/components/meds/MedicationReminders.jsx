import { useCallback, useEffect, useState } from "react";
import Icon from "../icons";
import Button from "../ui/Button";
import Notice from "../ui/Notice";
import { api, getApiError } from "../../lib/api";
import { getLanguage, t } from "../../lib/i18n";
import { MEDICATION_LABELS } from "../../lib/symptomMonitoringContent";

const TEXT = {
  ru: {
    title: "Напоминания о приёме",
    hint: "Время подбирается по количеству приёмов в сутки — его можно поменять.",
    remind: "Напоминать",
    addTime: "Добавить время",
    deleteCourse: "Удалить курс и историю приёмов",
    confirmDelete: "Удалить курс вместе с историей приёмов и напоминаниями?",
    empty: "Выберите препараты выше и сохраните — здесь появятся напоминания.",
  },
  en: {
    title: "Intake reminders",
    hint: "Times are suggested from the number of doses a day — you can change them.",
    remind: "Remind me",
    addTime: "Add time",
    deleteCourse: "Delete course and intake history",
    confirmDelete: "Delete this course with its intake history and reminders?",
    empty: "Select medications above and save — reminders will appear here.",
  },
  kk: {
    title: "Қабылдау туралы еске салғыштар",
    hint: "Уақыт тәулігіне қабылдау санына қарай таңдалады — оны өзгертуге болады.",
    remind: "Еске салу",
    addTime: "Уақыт қосу",
    deleteCourse: "Курсты және қабылдау тарихын жою",
    confirmDelete: "Курсты қабылдау тарихымен және еске салғыштарымен жою керек пе?",
    empty: "Жоғарыда дәрілерді таңдап, сақтаңыз — еске салғыштар осында пайда болады.",
  },
};

const timeOf = (reminder) => reminder.scheduled_at.slice(11, 16);

/** Активные курсы: время напоминаний, добавление/удаление, удаление курса. */
export default function MedicationReminders({ courses, onChanged }) {
  const language = getLanguage();
  const text = TEXT[language] || TEXT.ru;
  const [reminders, setReminders] = useState([]);
  const [newTime, setNewTime] = useState({});
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await api.get("/me/reminders");
      setReminders(response.data.filter((reminder) => reminder.type === "medication"));
    } catch (err) {
      setError(getApiError(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, courses]);

  async function run(action) {
    setError("");
    try {
      await action();
      await load();
    } catch (err) {
      setError(getApiError(err));
    }
  }

  const active = courses.filter((course) => course.is_active);

  return (
    <section className="rounded-[1.75rem] border border-slate-200/70 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-slate-900">
        <Icon name="bell" className="h-5 w-5 text-slate-500" />
        {text.title}
      </h2>
      <p className="mt-1 text-sm text-slate-500">{active.length ? text.hint : text.empty}</p>

      <ul className="mt-4 space-y-3">
        {active.map((course) => {
          const own = reminders
            .filter((reminder) => reminder.patient_medication_id === course.id)
            .sort((a, b) => timeOf(a).localeCompare(timeOf(b)));
          return (
            <li key={course.id} className="rounded-3xl bg-slate-100/70 p-4">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-white text-slate-700">
                  <Icon name="pill" className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-slate-900">
                    {MEDICATION_LABELS[course.medication_code]?.[language] || course.medication_code}
                  </p>
                  {course.dose_text && <p className="text-sm text-slate-500">{course.dose_text}</p>}
                </div>
                <button
                  type="button"
                  aria-label={text.deleteCourse}
                  title={text.deleteCourse}
                  onClick={() =>
                    window.confirm(text.confirmDelete) &&
                    run(async () => {
                      await api.delete(`/me/medications/${course.id}`);
                      onChanged?.();
                    })
                  }
                  className="grid h-11 w-11 place-items-center rounded-2xl text-slate-500 hover:bg-red-50 hover:text-red-700"
                >
                  <Icon name="trash" className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {own.map((reminder) => (
                  <span
                    key={reminder.id}
                    className="inline-flex min-h-10 items-center gap-1 rounded-full bg-white pl-4 pr-1 text-sm font-bold text-slate-900"
                  >
                    {timeOf(reminder)}
                    <button
                      type="button"
                      aria-label={`${t("common2.delete", language)} ${timeOf(reminder)}`}
                      onClick={() => run(() => api.delete(`/me/reminders/${reminder.id}`))}
                      className="grid h-8 w-8 place-items-center rounded-full text-slate-500 hover:bg-slate-100"
                    >
                      <Icon name="x" className="h-4 w-4" />
                    </button>
                  </span>
                ))}

                {own.length === 0 ? (
                  <Button variant="soft" onClick={() => run(() => api.post(`/me/medications/${course.id}/reminders`, {}))}>
                    <Icon name="bell" className="h-4 w-4" />
                    {text.remind}
                  </Button>
                ) : (
                  <span className="inline-flex items-center gap-1">
                    <input
                      type="time"
                      aria-label={text.addTime}
                      value={newTime[course.id] || ""}
                      onChange={(event) => setNewTime((current) => ({ ...current, [course.id]: event.target.value }))}
                      className="min-h-10 rounded-full border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-900"
                    />
                    <button
                      type="button"
                      aria-label={text.addTime}
                      disabled={!newTime[course.id]}
                      onClick={() =>
                        run(async () => {
                          await api.post(`/me/medications/${course.id}/reminders`, { times: [newTime[course.id]] });
                          setNewTime((current) => ({ ...current, [course.id]: "" }));
                        })
                      }
                      className="grid h-10 w-10 place-items-center rounded-full bg-emerald-600 text-white disabled:opacity-40"
                    >
                      <Icon name="plus" className="h-4 w-4" />
                    </button>
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <Notice tone="error" className="mt-3">{error}</Notice>
    </section>
  );
}
