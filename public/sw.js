/*
 * Service worker Allergy Tracker.
 * - показывает push-уведомления с напоминаниями;
 * - кнопки «Принял(а)» / «Через 1 час» отправляет на бэкенд без открытия сайта
 *   (право на действие даёт подписанный токен из самого уведомления);
 * - нажатие на уведомление открывает нужную страницу приложения.
 * Кэширования нет намеренно: данные всегда свежие с сервера.
 */
const API_BASE_URL_PARAM = new URL(self.location.href).searchParams.get("api");

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: "Allergy Tracker", body: event.data ? event.data.text() : "" };
  }

  const options = {
    body: data.body || "",
    icon: "/icons/icon-192.png",
    badge: "/icons/badge-96.png",
    tag: data.tag || undefined,
    renotify: Boolean(data.tag),
    data: {
      url: data.url || "/",
      actionToken: data.action_token || null,
    },
    actions: (data.actions || []).slice(0, 2),
  };

  event.waitUntil(self.registration.showNotification(data.title || "Allergy Tracker", options));
});

async function focusOrOpen(url) {
  const target = new URL(url, self.location.origin).href;
  const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  for (const client of windows) {
    if (client.url.startsWith(self.location.origin)) {
      await client.focus();
      if ("navigate" in client) return client.navigate(target);
      return client;
    }
  }
  return self.clients.openWindow(target);
}

async function sendAction(action, token) {
  if (!API_BASE_URL_PARAM || !token) return null;
  const response = await fetch(`${API_BASE_URL_PARAM}/push/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, token }),
  });
  if (!response.ok) return null;
  return response.json();
}

self.addEventListener("notificationclick", (event) => {
  const notification = event.notification;
  const { url, actionToken } = notification.data || {};
  notification.close();

  if (event.action === "med_taken" || event.action === "snooze") {
    event.waitUntil(
      sendAction(event.action, actionToken)
        .then((result) => {
          // короткое подтверждение, чтобы было видно, что нажатие сработало
          if (result && result.message) {
            return self.registration.showNotification("Allergy Tracker", {
              body: result.message,
              icon: "/icons/icon-192.png",
              badge: "/icons/badge-96.png",
              tag: "action-result",
            });
          }
          return focusOrOpen(url || "/");
        })
        .catch(() => focusOrOpen(url || "/")),
    );
    return;
  }

  event.waitUntil(focusOrOpen(url || "/"));
});
