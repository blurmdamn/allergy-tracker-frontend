import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Notice from "../ui/Notice";
import { getApiError } from "../../lib/api";
import { getAuthProviders, googleLoginRequest, telegramLoginRequest } from "../../lib/auth";
import { finishLogin } from "../../lib/session";
import { getLanguage, t } from "../../lib/i18n";
import useTheme from "../../hooks/useTheme";

function loadScript(src, attributes = {}, container = document.head) {
  const script = document.createElement("script");
  script.src = src;
  script.async = true;
  Object.entries(attributes).forEach(([key, value]) => script.setAttribute(key, value));
  container.appendChild(script);
  return script;
}

/**
 * Кнопки «Войти через Telegram / Google». Показываются, только если
 * бэкенд настроен (GET /auth/providers).
 */
export default function SocialLogin() {
  const language = getLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { theme } = useTheme();
  const [providers, setProviders] = useState(null);
  const [error, setError] = useState("");
  const telegramRef = useRef(null);
  const googleRef = useRef(null);

  useEffect(() => {
    getAuthProviders().then(setProviders);
  }, []);

  async function complete(request) {
    try {
      setError("");
      const data = await request();
      await finishLogin(navigate, { isNewUser: data.is_new_user, next: searchParams.get("next") });
    } catch (err) {
      setError(getApiError(err, t("auth.error", language)));
    }
  }

  // Telegram Login Widget
  useEffect(() => {
    const bot = providers?.telegram_bot_username;
    const container = telegramRef.current;
    if (!bot || !container) return undefined;

    window.onTelegramAuth = (user) => complete(() => telegramLoginRequest(user));
    container.innerHTML = "";
    loadScript(
      "https://telegram.org/js/telegram-widget.js?22",
      {
        "data-telegram-login": bot,
        "data-size": "large",
        "data-radius": "14",
        "data-onauth": "onTelegramAuth(user)",
        "data-request-access": "write",
        "data-lang": language,
      },
      container
    );
    return () => {
      delete window.onTelegramAuth;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providers?.telegram_bot_username, language]);

  // Google Identity Services
  useEffect(() => {
    const clientId = providers?.google_client_id;
    const container = googleRef.current;
    if (!clientId || !container) return;

    const render = () => {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => complete(() => googleLoginRequest(response.credential)),
      });
      container.innerHTML = "";
      window.google.accounts.id.renderButton(container, {
        theme: theme === "dark" ? "filled_black" : "outline",
        size: "large",
        shape: "pill",
        text: "continue_with",
        width: Math.min(container.offsetWidth || 320, 400),
        locale: language,
      });
    };

    if (window.google?.accounts?.id) render();
    else loadScript("https://accounts.google.com/gsi/client").addEventListener("load", render);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providers?.google_client_id, theme, language]);

  if (!providers || (!providers.telegram_bot_username && !providers.google_client_id)) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 text-sm text-slate-500">
        <span className="h-px flex-1 bg-slate-200" />
        {t("auth.or", language)}
        <span className="h-px flex-1 bg-slate-200" />
      </div>
      {providers.google_client_id && <div ref={googleRef} className="flex min-h-11 justify-center" />}
      {providers.telegram_bot_username && <div ref={telegramRef} className="flex min-h-11 justify-center" />}
      <Notice tone="error">{error}</Notice>
    </div>
  );
}
