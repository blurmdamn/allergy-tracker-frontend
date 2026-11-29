/*
 * «Установить приложение» (PWA): браузер присылает beforeinstallprompt один раз,
 * сохраняем событие, чтобы показать кнопку в настройках.
 */
let deferredPrompt = null;
const listeners = new Set();

export function captureInstallPrompt() {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event;
    listeners.forEach((listener) => listener(deferredPrompt));
  });
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    listeners.forEach((listener) => listener(null));
  });
}

export function getInstallPrompt() {
  return deferredPrompt;
}

export function onInstallPromptChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
