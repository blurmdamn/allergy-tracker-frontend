import { api, API_BASE_URL } from "./api";

/*
 * Push-уведомления браузера / установленного приложения (PWA).
 * Разрешение спрашиваем только когда человек сам нажал «Включить».
 */

export function isPushSupported() {
  return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

export function isIOS() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

export function isStandalone() {
  return window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

/** На iPhone push работает только в приложении, добавленном на экран «Домой». */
export function needsHomeScreenInstall() {
  return isIOS() && !isStandalone();
}

export async function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return null;
  try {
    return await navigator.serviceWorker.register(`/sw.js?api=${encodeURIComponent(API_BASE_URL)}`);
  } catch {
    return null;
  }
}

function urlBase64ToUint8Array(base64) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (char) => char.charCodeAt(0));
}

async function getRegistration() {
  const existing = await navigator.serviceWorker.getRegistration();
  return existing || (await registerServiceWorker());
}

/** "unsupported" | "ios-install" | "server-off" | "denied" | "on" | "off" */
export async function getPushState() {
  if (needsHomeScreenInstall()) return "ios-install";
  if (!isPushSupported()) return "unsupported";

  const config = await api.get("/push/config").then((r) => r.data).catch(() => ({ enabled: false }));
  if (!config.enabled) return "server-off";

  if (Notification.permission === "denied") return "denied";

  const registration = await getRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  return subscription ? "on" : "off";
}

export async function enablePush() {
  const config = (await api.get("/push/config")).data;
  if (!config.enabled) throw new Error("server-off");

  const permission = await Notification.requestPermission();
  if (permission !== "granted") throw new Error("denied");

  const registration = await getRegistration();
  await navigator.serviceWorker.ready;

  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(config.public_key),
    });
  }

  await api.post("/me/push-subscriptions", subscription.toJSON());
  return subscription;
}

export async function disablePush() {
  const registration = await navigator.serviceWorker.getRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  if (!subscription) return;

  await api.post("/me/push-subscriptions/remove", { endpoint: subscription.endpoint }).catch(() => {});
  await subscription.unsubscribe();
}

export async function sendTestPush() {
  await api.post("/me/push-subscriptions/test");
}

/** После входа: если устройство уже подписано — привязать подписку к текущему аккаунту. */
export async function resyncPushSubscription() {
  if (!isPushSupported() || Notification.permission !== "granted") return;
  const registration = await navigator.serviceWorker.getRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  if (subscription) {
    await api.post("/me/push-subscriptions", subscription.toJSON()).catch(() => {});
  }
}
