/** Разделы приложения: на компьютере — боковое меню, на телефоне — нижнее меню и «Ещё». */
export const NAV_ITEMS = [
  { to: "/", label: "nav.today", icon: "home", end: true, mobile: true },
  { to: "/symptom-monitoring", label: "nav.diary", icon: "diary" },
  { to: "/calendar", label: "nav.calendar", icon: "calendar", mobile: true },
  { to: "/medications", label: "nav.treatment", icon: "pill", mobile: true },
  { to: "/asit-schedule", label: "nav.asit", icon: "syringe" },
  { to: "/results", label: "nav.report", icon: "chart", mobile: true },
  { to: "/reminders", label: "nav.reminders", icon: "bell" },
  { to: "/allergy-info", label: "nav.allergyInfo", icon: "info" },
  { to: "/profile", label: "nav.profile", icon: "user" },
  { to: "/settings", label: "nav.settings", icon: "settings" },
];

export const MOBILE_TABS = NAV_ITEMS.filter((item) => item.mobile);
export const MOBILE_MORE = NAV_ITEMS.filter((item) => !item.mobile);
