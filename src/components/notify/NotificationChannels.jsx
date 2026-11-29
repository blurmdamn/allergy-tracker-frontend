import { useCallback, useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import Icon, { TelegramLogo } from "../icons";
import Button from "../ui/Button";
import Notice from "../ui/Notice";
import { api, getApiError } from "../../lib/api";
import { getLanguage, t, tf } from "../../lib/i18n";
import { disablePush, enablePush, getPushState, sendTestPush } from "../../lib/push";

const isTouchDevice = () => window.matchMedia?.("(pointer: coarse)").matches;

function ChannelRow({ icon, title, status, statusTone = "muted", children }) {
  return (
    <div className="flex flex-col gap-3 rounded-3xl bg-slate-100/70 p-4 sm:flex-row sm:items-center">
      <div className="flex flex-1 items-center gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white">{icon}</span>
        <div className="min-w-0">
          <p className="font-bold text-slate-900">{title}</p>
          <p className={`text-sm ${statusTone === "on" ? "font-semibold text-emerald-700" : "text-slate-500"}`}>{status}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

/** Подключение Telegram и push-уведомлений на этом устройстве. */
export default function NotificationChannels({ onChange }) {
  const language = getLanguage();
  const [telegram, setTelegram] = useState(null);
  const [pushState, setPushState] = useState("loading");
  const [showQr, setShowQr] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const loadTelegram = useCallback(async () => {
    try {
      const response = await api.get("/me/telegram/link");
      setTelegram(response.data);
      return response.data;
    } catch (err) {
      setError(getApiError(err));
      return null;
    }
  }, []);

  const loadPush = useCallback(async () => {
    setPushState(await getPushState().catch(() => "unsupported"));
  }, []);

  useEffect(() => {
    loadTelegram();
    loadPush();
  }, [loadTelegram, loadPush]);

  // пока ждём привязку в Telegram — проверяем статус, когда человек возвращается на сайт
  useEffect(() => {
    if (!telegram || telegram.is_linked) return undefined;
    const refresh = async () => {
      const data = await loadTelegram();
      if (data?.is_linked) {
        setShowQr(false);
        onChange?.();
      }
    };
    const timer = window.setInterval(refresh, 4000);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [telegram, loadTelegram, onChange]);

  async function run(name, action) {
    setBusy(name);
    setError("");
    setInfo("");
    try {
      await action();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusy("");
    }
  }

  function connectTelegram() {
    if (!telegram?.bot_url) return;
    if (isTouchDevice()) window.open(telegram.bot_url, "_blank", "noopener");
    else setShowQr(true);
  }

  const unlinkTelegram = () =>
    run("telegram", async () => {
      await api.delete("/me/telegram/unlink");
      await loadTelegram();
      onChange?.();
    });

  const togglePush = (on) =>
    run("push", async () => {
      try {
        if (on) await enablePush();
        else await disablePush();
      } catch (err) {
        if (err?.message === "denied") setPushState("denied");
        else throw err;
      }
      await loadPush();
      onChange?.();
    });

  const testPush = () =>
    run("test", async () => {
      await sendTestPush();
      setInfo(t("notify.testSent", language));
    });

  const pushMessages = {
    denied: t("notify.pushDenied", language),
    unsupported: t("notify.pushUnsupported", language),
    "server-off": t("notify.pushServerOff", language),
    "ios-install": t("notify.pushIos", language),
  };

  return (
    <div className="space-y-3">
      <ChannelRow
        icon={<TelegramLogo className="h-7 w-7" />}
        title={t("notify.telegram", language)}
        status={
          telegram?.is_linked
            ? tf("notify.telegramOn", { username: telegram.username ? ` · @${telegram.username}` : "" }, language)
            : telegram && !telegram.bot_url
              ? t("notify.botNotConfigured", language)
              : t("notify.telegramOff", language)
        }
        statusTone={telegram?.is_linked ? "on" : "muted"}
      >
        {telegram?.is_linked ? (
          <Button variant="outline" onClick={unlinkTelegram} disabled={busy === "telegram"}>
            {t("notify.disconnect", language)}
          </Button>
        ) : (
          <Button onClick={connectTelegram} disabled={!telegram?.bot_url}>
            <Icon name="send" className="h-4 w-4" />
            {t("notify.connect", language)}
          </Button>
        )}
      </ChannelRow>

      {showQr && telegram?.bot_url && !telegram.is_linked && (
        <div className="flex animate-rise flex-col items-center gap-4 rounded-3xl bg-white p-5 text-center sm:flex-row sm:text-left">
          <div className="rounded-2xl bg-[#ffffff] p-3">
            <QRCodeSVG value={telegram.bot_url} size={148} />
          </div>
          <div className="space-y-3">
            <p className="text-sm text-slate-600">
              {t("notify.qrText", language)}
            </p>
            <a href={telegram.bot_url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-slate-900 px-4 text-sm font-bold text-white">
              <TelegramLogo className="h-5 w-5" />
              {t("notify.telegram", language)}
            </a>
          </div>
        </div>
      )}

      <ChannelRow
        icon={<Icon name="smartphone" className="h-6 w-6 text-slate-700" />}
        title={t("notify.push", language)}
        status={
          pushState === "on"
            ? t("notify.pushOn", language)
            : pushMessages[pushState] || t("notify.pushOff", language)
        }
        statusTone={pushState === "on" ? "on" : "muted"}
      >
        {pushState === "on" && (
          <>
            <Button variant="ghost" onClick={testPush} disabled={busy === "test"}>
              {t("notify.test", language)}
            </Button>
            <Button variant="outline" onClick={() => togglePush(false)} disabled={busy === "push"}>
              {t("notify.disable", language)}
            </Button>
          </>
        )}
        {pushState === "off" && (
          <Button onClick={() => togglePush(true)} disabled={busy === "push"}>
            <Icon name="bell" className="h-4 w-4" />
            {t("notify.enable", language)}
          </Button>
        )}
      </ChannelRow>

      <Notice tone="error">{error}</Notice>
      <Notice tone="success">{info}</Notice>
    </div>
  );
}
