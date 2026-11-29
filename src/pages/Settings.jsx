import { useEffect, useMemo, useState } from "react";
import Icon from "../components/icons";
import PasswordInput from "../components/auth/PasswordInput";
import Button from "../components/ui/Button";
import Field from "../components/ui/Field";
import Input from "../components/ui/Input";
import Notice from "../components/ui/Notice";
import Segmented from "../components/ui/Segmented";
import useTheme from "../hooks/useTheme";
import { api, getApiError } from "../lib/api";
import { clearAuth, deviceTimezone, logout, meRequest, saveAuth } from "../lib/auth";
import { getLanguage, LANGUAGES, setLanguage, t, tf } from "../lib/i18n";
import { isIOS, isStandalone } from "../lib/push";
import { getInstallPrompt, onInstallPromptChange } from "../lib/install";
import LegalLinks from "../components/LegalLinks";

function Section({ title, icon, children }) {
  return (
    <section className="rounded-[1.75rem] border border-slate-200/70 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-slate-900">
        <Icon name={icon} className="h-5 w-5 text-slate-500" />
        {title}
      </h2>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

function timezoneList() {
  try {
    return Intl.supportedValuesOf("timeZone");
  } catch {
    return ["Asia/Almaty", "Asia/Aqtobe", "Europe/Moscow", "UTC"];
  }
}

function AppearanceSection({ language }) {
  const { preference, setPreference } = useTheme();

  async function changeLanguage(code) {
    setLanguage(code);
    await api.put("/me/notification-settings", { language: code }).catch(() => {});
    window.location.reload();
  }

  return (
    <Section title={t("settings.appearance", language)} icon="sun">
      <div className="space-y-2">
        <p className="text-sm font-semibold text-slate-700">{t("theme.title", language)}</p>
        <Segmented
          label={t("theme.title", language)}
          value={preference}
          onChange={setPreference}
          options={[
            { value: "system", label: t("theme.system", language), icon: <Icon name="monitor" className="h-4 w-4" /> },
            { value: "light", label: t("theme.light", language), icon: <Icon name="sun" className="h-4 w-4" /> },
            { value: "dark", label: t("theme.dark", language), icon: <Icon name="moon" className="h-4 w-4" /> },
          ]}
        />
      </div>
      <div className="space-y-2">
        <p className="text-sm font-semibold text-slate-700">{t("settings.language", language)}</p>
        <Segmented
          label={t("settings.language", language)}
          value={language}
          onChange={changeLanguage}
          options={Object.values(LANGUAGES).map((item) => ({ value: item.code, label: item.label }))}
        />
      </div>
    </Section>
  );
}

function AccountSection({ me, onUpdated, language }) {
  const zones = useMemo(() => timezoneList(), []);
  const device = deviceTimezone();
  const [timezone, setTimezone] = useState(me.timezone);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [status, setStatus] = useState({ tone: "", text: "" });
  const [busy, setBusy] = useState(false);

  async function saveTimezone(value) {
    setTimezone(value);
    try {
      await api.put("/me/profile", { timezone: value });
      setStatus({ tone: "success", text: t("notify.saved", language) });
      onUpdated();
    } catch (err) {
      setStatus({ tone: "error", text: getApiError(err) });
    }
  }

  async function changePassword(event) {
    event.preventDefault();
    setBusy(true);
    setStatus({ tone: "", text: "" });
    try {
      const response = await api.post("/auth/change-password", {
        current_password: me.has_password ? currentPassword : null,
        new_password: newPassword,
      });
      saveAuth({ accessToken: response.data.access_token, refreshToken: response.data.refresh_token });
      setCurrentPassword("");
      setNewPassword("");
      setStatus({ tone: "success", text: t("settings.passwordChanged", language) });
      onUpdated();
    } catch (err) {
      setStatus({ tone: "error", text: getApiError(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Section title={t("settings.account", language)} icon="user">
      {me.email ? (
        <p className="text-sm text-slate-500">
          {t("auth.email", language)}: <b className="text-slate-900">{me.email}</b>
        </p>
      ) : (
        <Notice tone="info">{t("settings.noEmailAccount", language)}</Notice>
      )}

      <Field label={t("settings.timezone", language)} hint={t("settings.timezoneHint", language)}>
        {(id) => (
          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              id={id}
              value={timezone}
              onChange={(event) => saveTimezone(event.target.value)}
              className="min-h-11 flex-1 rounded-2xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900"
            >
              {!zones.includes(timezone) && <option value={timezone}>{timezone}</option>}
              {zones.map((zone) => (
                <option key={zone} value={zone}>
                  {zone.replaceAll("_", " ")}
                </option>
              ))}
            </select>
            {device && device !== timezone && (
              <Button variant="soft" onClick={() => saveTimezone(device)}>
                {tf("settings.useDevice", { tz: device }, language)}
              </Button>
            )}
          </div>
        )}
      </Field>

      {me.email && (
        <form onSubmit={changePassword} className="space-y-3 rounded-3xl bg-slate-100/70 p-4">
          <p className="font-semibold text-slate-900">
            {me.has_password ? t("settings.changePassword", language) : t("settings.setPassword", language)}
          </p>
          {me.has_password && (
            <Field label={t("settings.currentPassword", language)}>
              {(id) => (
                <PasswordInput id={id} autoComplete="current-password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
              )}
            </Field>
          )}
          <Field label={t("settings.newPassword", language)} hint={t("auth.passwordHint", language)}>
            {(id) => (
              <PasswordInput id={id} autoComplete="new-password" required minLength={8} maxLength={72} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            )}
          </Field>
          <Button type="submit" disabled={busy}>
            {t("common2.save", language)}
          </Button>
        </form>
      )}

      <Notice tone={status.tone || "info"}>{status.text}</Notice>
    </Section>
  );
}

function InstallSection({ language }) {
  const [prompt, setPrompt] = useState(getInstallPrompt());
  useEffect(() => onInstallPromptChange(setPrompt), []);

  if (isStandalone()) return null;
  if (!prompt && !isIOS()) return null;

  return (
    <Section title={t("settings.install", language)} icon="smartphone">
      <p className="text-sm text-slate-500">{t("settings.installHint", language)}</p>
      {prompt ? (
        <Button
          onClick={async () => {
            prompt.prompt();
            await prompt.userChoice.catch(() => null);
            setPrompt(null);
          }}
        >
          <Icon name="download" className="h-4 w-4" />
          {t("settings.installButton", language)}
        </Button>
      ) : (
        <Notice tone="info">{t("settings.installIos", language)}</Notice>
      )}
    </Section>
  );
}

function DataSection({ me, language }) {
  const [confirming, setConfirming] = useState(false);
  const [password, setPassword] = useState("");
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function exportData() {
    setError("");
    try {
      const response = await api.get("/me/export", { responseType: "blob" });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = `allergy-tracker-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(getApiError(err));
    }
  }

  async function deleteAccount(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.post("/me/delete", me.has_password ? { password } : { confirm: true });
      clearAuth();
      window.location.href = "/register";
    } catch (err) {
      setError(getApiError(err));
      setBusy(false);
    }
  }

  const canDelete = me.has_password ? password.length > 0 : typed.trim().toUpperCase() === t("settings.deleteWord", language);

  return (
    <Section title={t("settings.data", language)} icon="download">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <p className="flex-1 text-sm text-slate-500">{t("settings.exportHint", language)}</p>
        <Button variant="outline" onClick={exportData}>
          <Icon name="download" className="h-4 w-4" />
          {t("settings.export", language)}
        </Button>
      </div>

      <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
        <p className="flex-1 text-sm text-slate-500">{t("settings.deleteHint", language)}</p>
        <Button variant="danger" onClick={() => setConfirming(true)}>
          <Icon name="trash" className="h-4 w-4" />
          {t("settings.deleteAccount", language)}
        </Button>
      </div>

      {confirming && (
        <form onSubmit={deleteAccount} className="animate-rise space-y-3 rounded-3xl border-2 border-red-200 bg-red-50 p-4">
          <p className="font-bold text-red-800">{t("settings.deleteConfirmTitle", language)}</p>
          <p className="text-sm text-red-700">{t("settings.deleteConfirmText", language)}</p>
          {me.has_password ? (
            <Field label={t("settings.deleteConfirmPassword", language)}>
              {(id) => <PasswordInput id={id} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />}
            </Field>
          ) : (
            <Field label={t("settings.deleteConfirmType", language)}>
              {(id) => <Input id={id} value={typed} onChange={(e) => setTyped(e.target.value)} />}
            </Field>
          )}
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setConfirming(false)}>
              {t("common2.cancel", language)}
            </Button>
            <Button type="submit" disabled={!canDelete || busy} className="bg-red-700 text-[#ffffff] hover:bg-red-800">
              {t("settings.deleteButton", language)}
            </Button>
          </div>
        </form>
      )}

      <Notice tone="error">{error}</Notice>
    </Section>
  );
}

export default function Settings() {
  const language = getLanguage();
  const [me, setMe] = useState(null);
  const [error, setError] = useState("");

  const load = () =>
    meRequest()
      .then(setMe)
      .catch((err) => setError(getApiError(err)));

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{t("settings.title", language)}</h1>
      <Notice tone="error">{error}</Notice>

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="space-y-5">
          <AppearanceSection language={language} />
          <InstallSection language={language} />
          {me && <DataSection me={me} language={language} />}
        </div>
        <div className="space-y-5">{me && <AccountSection me={me} onUpdated={load} language={language} />}</div>
      </div>

      <LegalLinks />

      <button
        type="button"
        onClick={logout}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-white text-base font-bold text-slate-800 shadow-sm lg:hidden"
      >
        <Icon name="logout" className="h-5 w-5" />
        {t("nav.logout", language)}
      </button>
    </div>
  );
}
