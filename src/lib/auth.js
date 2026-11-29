import { api } from "./api";
import { getLanguage } from "./i18n";

export function saveAuth({ accessToken, refreshToken }) {
  localStorage.setItem("access_token", accessToken);
  localStorage.setItem("refresh_token", refreshToken || "");
  localStorage.setItem("role", "patient");
}

export function clearAuth() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("role");
  localStorage.removeItem("token");
}

export function getToken() {
  return localStorage.getItem("access_token");
}

export function getRole() {
  return "patient";
}

export function isAuthenticated() {
  return Boolean(getToken());
}

function saveTokens(data) {
  if (!data?.access_token) {
    throw new Error("No access token in response");
  }
  saveAuth({ accessToken: data.access_token, refreshToken: data.refresh_token });
  return data;
}

/** Часовой пояс устройства: подставляем при регистрации, чтобы не спрашивать. */
export function deviceTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
  } catch {
    return undefined;
  }
}

export async function loginRequest({ email, password }) {
  const response = await api.post("/auth/login", { email, password });
  return saveTokens(response.data);
}

export async function registerRequest({ email, password }) {
  const response = await api.post("/auth/register", {
    email,
    password,
    role: "patient",
    timezone: deviceTimezone(),
  });
  return saveTokens(response.data);
}

export async function telegramLoginRequest(telegramUser) {
  const response = await api.post("/auth/telegram", {
    ...telegramUser,
    timezone: deviceTimezone(),
    language: getLanguage(),
  });
  return saveTokens(response.data);
}

export async function googleLoginRequest(credential) {
  const response = await api.post("/auth/google", {
    credential,
    timezone: deviceTimezone(),
    language: getLanguage(),
  });
  return saveTokens(response.data);
}

export async function getAuthProviders() {
  try {
    const response = await api.get("/auth/providers");
    return response.data;
  } catch {
    return { google_client_id: null, telegram_bot_username: null };
  }
}

export async function meRequest() {
  const response = await api.get("/auth/me");
  return response.data;
}

export function logout() {
  clearAuth();
  window.location.href = "/login";
}
