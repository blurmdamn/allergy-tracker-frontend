import axios from "axios";
import { getLanguage, t } from "./i18n";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

export const api = axios.create({
  baseURL: API_BASE_URL,
});

const ACCESS_KEY = "access_token";
const REFRESH_KEY = "refresh_token";

function clearAuthData() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem("token");
  localStorage.removeItem("role");
}

const PUBLIC_PATHS = ["/login", "/register", "/forgot-password", "/reset-password"];

function isAuthPage() {
  return PUBLIC_PATHS.includes(window.location.pathname);
}

function redirectToLogin() {
  clearAuthData();
  if (isAuthPage()) return;
  const currentPath = window.location.pathname + window.location.search;
  window.location.href = `/login?expired=1&next=${encodeURIComponent(currentPath)}`;
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(ACCESS_KEY);

  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

/*
 * Access-токен живёт 30 минут. Когда он истёк, один раз обновляем его
 * refresh-токеном и повторяем запрос; параллельные запросы ждут то же обновление.
 */
let refreshPromise = null;

async function refreshAccessToken() {
  const refreshToken = localStorage.getItem(REFRESH_KEY);
  if (!refreshToken) throw new Error("No refresh token");

  const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
    refresh_token: refreshToken,
  });

  localStorage.setItem(ACCESS_KEY, response.data.access_token);
  localStorage.setItem(REFRESH_KEY, response.data.refresh_token);
  return response.data.access_token;
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status;
    const original = error?.config;
    const url = original?.url || "";

    const isAuthCall = url.startsWith("/auth/login") || url.startsWith("/auth/refresh");

    if (status === 401 && original && !original._retried && !isAuthCall) {
      original._retried = true;

      try {
        refreshPromise = refreshPromise || refreshAccessToken();
        const token = await refreshPromise;
        original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      } catch {
        redirectToLogin();
      } finally {
        refreshPromise = null;
      }
    } else if (status === 401 && !isAuthCall) {
      redirectToLogin();
    }

    return Promise.reject(error);
  }
);

export function getApiError(error, fallback) {
  const language = getLanguage();
  const status = error?.response?.status;

  if (status === 401) {
    return t("errors.sessionExpired", language);
  }

  if (status === 429) {
    return t("errors.tooManyAttempts", language);
  }

  if (!error?.response && error?.message) {
    return t("errors.network", language);
  }

  const detail = error?.response?.data?.detail;

  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail)) {
    return detail
      .map((item) => item?.msg || item?.message || JSON.stringify(item))
      .join(", ");
  }

  return fallback || t("common.error", language);
}
