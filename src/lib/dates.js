/** "2026-11-29" -> Date в местном времени (без сдвига часового пояса). */
export function parseLocalDate(value) {
  const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);
  return new Date(year, month - 1, day);
}

/** Сегодняшняя дата устройства в формате YYYY-MM-DD. */
export function todayISO(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Цвет точки/столбика по тяжести дня. */
export const SEVERITY_BG = {
  none: "bg-sev-none",
  mild: "bg-sev-mild",
  moderate: "bg-sev-moderate",
  high: "bg-sev-high",
  severe: "bg-sev-severe",
};
