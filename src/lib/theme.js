/**
 * Тема оформления: "light" (тёплая светлая), "dark" (тёмная) или "system".
 * Атрибут data-theme ставится на <html>; скрипт в index.html делает это
 * ещё до загрузки React, чтобы страница не мигала.
 */
const STORAGE_KEY = "app_theme";
const THEME_COLORS = { light: "#fff7ec", dark: "#0b0f1a" };

export const THEMES = ["system", "light", "dark"];

function readStored() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getThemePreference() {
  const value = readStored();
  return THEMES.includes(value) ? value : "system";
}

function systemTheme() {
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function resolveTheme(preference = getThemePreference()) {
  return preference === "system" ? systemTheme() : preference;
}

export function applyTheme(preference = getThemePreference()) {
  const theme = resolveTheme(preference);
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[theme]);
  return theme;
}

export function setThemePreference(preference) {
  try {
    localStorage.setItem(STORAGE_KEY, preference);
  } catch {
    // приватный режим — тема просто не запомнится
  }
  applyTheme(preference);
  window.dispatchEvent(new CustomEvent("themechange"));
}

/** Следить за системной темой, пока выбран режим "system". */
export function watchSystemTheme() {
  const media = window.matchMedia?.("(prefers-color-scheme: dark)");
  if (!media) return () => {};
  const listener = () => {
    if (getThemePreference() === "system") {
      applyTheme("system");
      window.dispatchEvent(new CustomEvent("themechange"));
    }
  };
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}
