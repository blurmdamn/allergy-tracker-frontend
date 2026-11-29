import { Navigate } from "react-router-dom";
import { isAuthenticated } from "../lib/auth";

/** Вход/регистрация для уже вошедшего пользователя не нужны — сразу в приложение. */
export default function PublicOnly({ children }) {
  return isAuthenticated() ? <Navigate to="/" replace /> : children;
}
