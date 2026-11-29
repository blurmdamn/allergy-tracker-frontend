import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AuthShell from "../components/auth/AuthShell";
import PasswordInput from "../components/auth/PasswordInput";
import Button from "../components/ui/Button";
import Field from "../components/ui/Field";
import Notice from "../components/ui/Notice";
import { api, getApiError } from "../lib/api";
import { getLanguage, t } from "../lib/i18n";

export default function ResetPassword() {
  const language = getLanguage();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState(token ? "" : t("auth.resetInvalid", language));

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api.post("/auth/reset-password", { token, new_password: password });
      setDone(true);
    } catch (err) {
      setError(err?.response?.status === 400 ? t("auth.resetInvalid", language) : getApiError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell title={t("auth.resetTitle", language)} subtitle={done ? null : t("auth.resetText", language)}>
      {done ? (
        <div className="space-y-4">
          <Notice tone="success">{t("auth.resetDone", language)}</Notice>
          <Link to="/login" className="flex min-h-13 items-center justify-center rounded-2xl bg-emerald-600 text-base font-bold text-white">
            {t("auth.toLogin", language)}
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label={t("auth.newPassword", language)} hint={t("auth.passwordHint", language)}>
            {(id) => (
              <PasswordInput id={id} autoComplete="new-password" required minLength={8} maxLength={72} value={password} onChange={(e) => setPassword(e.target.value)} disabled={!token} />
            )}
          </Field>
          <Notice tone="error">{error}</Notice>
          <Button type="submit" disabled={loading || !token} className="min-h-13 w-full text-base">
            {t("auth.savePassword", language)}
          </Button>
          <p className="text-center">
            <Link to="/forgot-password" className="text-sm font-bold text-emerald-700 hover:underline">
              {t("auth.forgotTitle", language)}
            </Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
}
