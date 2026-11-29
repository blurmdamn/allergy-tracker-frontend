import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthShell from "../components/auth/AuthShell";
import PasswordInput from "../components/auth/PasswordInput";
import SocialLogin from "../components/auth/SocialLogin";
import Button from "../components/ui/Button";
import Field from "../components/ui/Field";
import Input from "../components/ui/Input";
import Notice from "../components/ui/Notice";
import { getApiError } from "../lib/api";
import { registerRequest } from "../lib/auth";
import { finishLogin } from "../lib/session";
import { getLanguage, t } from "../lib/i18n";

export default function Register() {
  const language = getLanguage();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await registerRequest({ email: email.trim(), password });
      await finishLogin(navigate, { isNewUser: true });
    } catch (err) {
      setError(getApiError(err, t("auth.error", language)));
      setLoading(false);
    }
  }

  return (
    <AuthShell title={t("auth.registerTitle", language)} subtitle={t("auth.welcomeText", language)}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label={t("auth.email", language)}>
          {(id) => (
            <Input id={id} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          )}
        </Field>
        <Field label={t("auth.password", language)} hint={t("auth.passwordHint", language)}>
          {(id) => (
            <PasswordInput id={id} autoComplete="new-password" required minLength={8} maxLength={72} value={password} onChange={(e) => setPassword(e.target.value)} />
          )}
        </Field>

        <Notice tone="error">{error}</Notice>

        <Button type="submit" disabled={loading} className="min-h-13 w-full text-base">
          {loading ? t("auth.registering", language) : t("auth.register", language)}
        </Button>
      </form>

      <div className="mt-6">
        <SocialLogin />
      </div>

      <p className="mt-8 text-center text-sm text-slate-500">
        {t("auth.haveAccount", language)}{" "}
        <Link to="/login" className="font-bold text-emerald-700 hover:underline">
          {t("auth.toLogin", language)}
        </Link>
      </p>
    </AuthShell>
  );
}
