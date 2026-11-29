import { useEffect, useState } from "react";
import { getThemePreference, resolveTheme, setThemePreference } from "../lib/theme";

/** Текущая тема и смена темы; перерисовывает компонент при смене. */
export default function useTheme() {
  const [preference, setPreference] = useState(getThemePreference());
  const [theme, setTheme] = useState(resolveTheme());

  useEffect(() => {
    const update = () => {
      setPreference(getThemePreference());
      setTheme(resolveTheme());
    };
    window.addEventListener("themechange", update);
    return () => window.removeEventListener("themechange", update);
  }, []);

  return { preference, theme, setPreference: setThemePreference };
}
