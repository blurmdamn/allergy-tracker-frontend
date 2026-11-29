import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthShell from "../components/auth/AuthShell";
import PasswordInput from "../components/auth/PasswordInput";
import SocialLogin from "../components/auth/SocialLogin";
import Button from "../components/ui/Button";
import Field from "../components/ui/Field";
import Input from "../components/ui/Input";
import Notice from "../components/ui/Notice";
import { getApiError } from "../lib/api";
import { loginRequest } from "../lib/auth";
import { finishLogin } from "../lib/session";
import { getLanguage, t } from "../lib/i18n";

export default function Login() {
  const language = getLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await loginRequest({ email: email.trim(), password });
      await finishLogin(navigate, { next: searchParams.get("next") });
    } catch (err) {
      setError(getApiError(err, t("auth.error", language)));
      setLoading(false);
    }
  }

  return (
    <AuthShell title={t("auth.loginTitle", language)} subtitle={t("auth.welcomeText", language)}>
      {searchParams.get("expired") && <Notice tone="info" className="mb-4">{t("auth.expired", language)}</Notice>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label={t("auth.email", language)}>
          {(id) => (
            <Input id={id} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          )}
        </Field>
        <Field label={t("auth.password", language)}>
          {(id) => (
            <PasswordInput id={id} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          )}
        </Field>
        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-sm font-semibold text-emerald-700 hover:underline">
            {t("auth.forgot", language)}
          </Link>
        </div>

        <Notice tone="error">{error}</Notice>

        <Button type="submit" disabled={loading} className="min-h-13 w-full text-base">
          {loading ? t("auth.loggingIn", language) : t("auth.login", language)}
        </Button>
      </form>

      <div className="mt-6">
        <SocialLogin />
      </div>

      <p className="mt-8 text-center text-sm text-slate-500">
        {t("auth.noAccount", language)}{" "}
        <Link to="/register" className="font-bold text-emerald-700 hover:underline">
          {t("auth.toRegister", language)}
        </Link>
      </p>
    </AuthShell>
  );
}
