import { useState } from "react";
import { Link } from "react-router-dom";
import AuthShell from "../components/auth/AuthShell";
import Button from "../components/ui/Button";
import Field from "../components/ui/Field";
import Input from "../components/ui/Input";
import Notice from "../components/ui/Notice";
import { api, getApiError } from "../lib/api";
import { getLanguage, t } from "../lib/i18n";

export default function ForgotPassword() {
  const language = getLanguage();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api.post("/auth/forgot-password", { email: email.trim() });
      setSent(true);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell title={t("auth.forgotTitle", language)} subtitle={sent ? null : t("auth.forgotText", language)}>
      {sent ? (
        <Notice tone="success">{t("auth.forgotSent", language)}</Notice>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label={t("auth.email", language)}>
            {(id) => <Input id={id} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />}
          </Field>
          <Notice tone="error">{error}</Notice>
          <Button type="submit" disabled={loading} className="min-h-13 w-full text-base">
            {loading ? t("auth.sending", language) : t("auth.sendLink", language)}
          </Button>
        </form>
      )}
      <p className="mt-8 text-center">
        <Link to="/login" className="text-sm font-bold text-emerald-700 hover:underline">
          {t("auth.backToLogin", language)}
        </Link>
      </p>
    </AuthShell>
  );
}
