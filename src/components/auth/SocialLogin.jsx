import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { TelegramLogo } from "../icons";
import Notice from "../ui/Notice";
import { getApiError } from "../../lib/api";
import { getAuthProviders, googleLoginRequest, telegramLoginRequest } from "../../lib/auth";
import { finishLogin } from "../../lib/session";
import { getLanguage, t } from "../../lib/i18n";
import useTheme from "../../hooks/useTheme";

const TELEGRAM_SCRIPT = "https://telegram.org/js/telegram-widget.js?22";
const GOOGLE_SCRIPT = "https://accounts.google.com/gsi/client";
const BUTTON_MAX_WIDTH = 400;

function loadScriptOnce(src) {
  const existing = document.querySelector(`script[src="${src}"]`);
  if (existing) {
    return existing.dataset.loaded ? Promise.resolve() : new Promise((resolve) => existing.addEventListener("load", resolve));
  }
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.addEventListener("load", () => {
      script.dataset.loaded = "1";
      resolve();
    });
    script.addEventListener("error", reject);
    document.head.appendChild(script);
  });
}

// Google разрешает вызвать initialize() один раз на страницу; колбэк меняем через переменную
let googleInitializedFor = null;
let googleCallback = null;

// Telegram пускает вход только с домена, указанного боту в @BotFather,
// поэтому на localhost кнопку не показываем — она всё равно не сработает.
const isLocalhost = () => ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);

/**
 * Кнопки «Войти через Google / Telegram». Показываются, только если
 * бэкенд настроен (GET /auth/providers). Регистрация и вход — одна кнопка:
 * если аккаунта нет, он создаётся.
 */
export default function SocialLogin() {
  const language = getLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { theme } = useTheme();
  const [providers, setProviders] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const googleRef = useRef(null);

  useEffect(() => {
    getAuthProviders().then(setProviders);
  }, []);

  async function complete(request) {
    try {
      setError("");
      setBusy(true);
      const data = await request();
      await finishLogin(navigate, { isNewUser: data.is_new_user, next: searchParams.get("next") });
    } catch (err) {
      setError(getApiError(err, t("auth.error", language)));
    } finally {
      setBusy(false);
    }
  }

  const telegramEnabled = Boolean(providers?.telegram_bot_id) && !isLocalhost();

  useEffect(() => {
    if (telegramEnabled) loadScriptOnce(TELEGRAM_SCRIPT).catch(() => {});
  }, [telegramEnabled]);

  function loginWithTelegram() {
    const login = window.Telegram?.Login;
    if (!login) {
      setError(t("auth.error", language));
      return;
    }
    // окно Telegram: пользователь подтверждает вход, бот получает право писать
    login.auth({ bot_id: providers.telegram_bot_id, request_access: "write", lang: language }, (user) => {
      if (user) complete(() => telegramLoginRequest(user));
    });
  }

  // Google Identity Services рисует свою кнопку (так требует Google)
  useEffect(() => {
    const clientId = providers?.google_client_id;
    const container = googleRef.current;
    if (!clientId || !container) return;

    let cancelled = false;
    // язык кнопки Google задаётся при загрузке скрипта
    loadScriptOnce(`${GOOGLE_SCRIPT}?hl=${language}`)
      .then(() => {
        if (cancelled) return;
        googleCallback = (response) => complete(() => googleLoginRequest(response.credential));
        if (googleInitializedFor !== clientId) {
          window.google.accounts.id.initialize({
            client_id: clientId,
            callback: (response) => googleCallback?.(response),
          });
          googleInitializedFor = clientId;
        }
        container.innerHTML = "";
        window.google.accounts.id.renderButton(container, {
          theme: theme === "dark" ? "filled_black" : "outline",
          size: "large",
          shape: "pill",
          text: "continue_with",
          logo_alignment: "left",
          width: Math.min(container.offsetWidth || BUTTON_MAX_WIDTH, BUTTON_MAX_WIDTH),
          locale: language,
        });
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providers?.google_client_id, theme, language]);

  const googleEnabled = Boolean(providers?.google_client_id);
  if (!googleEnabled && !telegramEnabled) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 text-sm text-slate-500">
        <span className="h-px flex-1 bg-slate-200" />
        {t("auth.or", language)}
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      {googleEnabled && (
        // color-scheme: light — иначе в тёмной теме браузер рисует белую подложку под iframe Google
        <div ref={googleRef} className="flex min-h-11 w-full justify-center" style={{ colorScheme: "light" }} />
      )}

      {telegramEnabled && (
        <button
          type="button"
          onClick={loginWithTelegram}
          disabled={busy}
          className="mx-auto flex h-11 w-full max-w-[400px] items-center justify-center gap-3 rounded-full bg-[#229ED9] px-4 text-sm font-semibold text-[#ffffff] transition hover:bg-[#1c8cc2] disabled:opacity-60"
        >
          <TelegramLogo className="h-6 w-6" />
          {t("auth.withTelegram", language)}
        </button>
      )}

      <Notice tone="error">{error}</Notice>
    </div>
  );
}
