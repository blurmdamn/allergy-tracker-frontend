import { useCallback, useEffect, useState } from "react";
import Icon from "../icons";
import Notice from "../ui/Notice";
import Switch from "../ui/Switch";
import NotificationChannels from "./NotificationChannels";
import { api, getApiError } from "../../lib/api";
import { getLanguage, t } from "../../lib/i18n";

/** Каналы, пауза и время ежедневного напоминания о чекапе. */
export default function NotificationSettingsPanel({ compact = false }) {
  const language = getLanguage();
  const [settings, setSettings] = useState(null);
  const [time, setTime] = useState("21:00");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const load = useCallback(async () => {
    try {
      const response = await api.get("/me/notification-settings");
      setSettings(response.data);
      if (response.data.checkin_reminder_time) setTime(response.data.checkin_reminder_time.slice(0, 5));
    } catch (err) {
      setError(getApiError(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function update(patch) {
    setError("");
    setSaved(false);
    try {
      const response = await api.put("/me/notification-settings", patch);
      setSettings(response.data);
      setSaved(true);
      window.setTimeout(() => setSaved(false), 1800);
    } catch (err) {
      setError(getApiError(err));
    }
  }

  const checkinOn = Boolean(settings?.checkin_reminder_time);
  const noChannels = settings && !settings.telegram_linked && settings.push_devices === 0;

  return (
    <section className="rounded-[1.75rem] border border-slate-200/70 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-slate-900">{t("notify.title", language)}</h2>
          <p className="mt-1 text-sm text-slate-500">{t("notify.subtitle", language)}</p>
        </div>
        {saved && (
          <span className="flex animate-fade items-center gap-1 text-sm font-semibold text-emerald-700" role="status">
            <Icon name="check" className="h-4 w-4" />
            {t("notify.saved", language)}
          </span>
        )}
      </div>

      <div className="mt-5">
        <NotificationChannels onChange={load} />
      </div>

      {noChannels && !compact && (
        <Notice tone="warning" className="mt-3">
          <b>{t("notify.noChannelTitle", language)}.</b> {t("notify.noChannelText", language)}
        </Notice>
      )}

      {settings && (
        <div className="mt-5 divide-y divide-slate-100 border-t border-slate-100">
          <div className="flex items-center gap-4 py-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-slate-100 text-slate-700">
              <Icon name="clock" className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-slate-900">{t("notify.checkupTime", language)}</p>
              <p className="text-sm text-slate-500">{t("notify.checkupTimeHint", language)}</p>
            </div>
            <input
              type="time"
              value={time}
              disabled={!checkinOn}
              onChange={(event) => setTime(event.target.value)}
              onBlur={() => checkinOn && time && update({ checkin_reminder_time: time })}
              aria-label={t("notify.checkupTime", language)}
              className="min-h-11 rounded-2xl border border-slate-200 bg-white px-3 text-base font-semibold text-slate-900 disabled:opacity-50"
            />
            <Switch
              checked={checkinOn}
              label={t("notify.checkupTime", language)}
              onChange={(on) => update({ checkin_reminder_time: on ? time || "21:00" : null })}
            />
          </div>

          <div className="flex items-center gap-4 py-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-slate-100 text-slate-700">
              <Icon name="pause" className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-slate-900">{t("notify.pause", language)}</p>
              <p className="text-sm text-slate-500">{t("notify.pauseHint", language)}</p>
            </div>
            <Switch
              checked={!settings.notifications_enabled}
              label={t("notify.pause", language)}
              onChange={(paused) => update({ notifications_enabled: !paused })}
            />
          </div>
        </div>
      )}

      <Notice tone="error" className="mt-3">{error}</Notice>
    </section>
  );
}
