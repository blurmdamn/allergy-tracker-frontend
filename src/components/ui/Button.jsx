import { cn } from "../../lib/cn";

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl px-4 py-2 text-sm font-semibold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60";

const variants = {
  primary: "bg-emerald-600 text-white shadow-sm hover:bg-emerald-700",
  dark: "bg-slate-900 text-white hover:bg-slate-800",
  ghost: "text-slate-700 hover:bg-slate-100",
  soft: "bg-emerald-50 text-emerald-700 hover:bg-emerald-100",
  outline: "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100",
  danger: "bg-red-50 text-red-700 hover:bg-red-100",
  second: "bg-second text-on-second hover:opacity-90",
};

export default function Button({ variant = "primary", className, type = "button", ...props }) {
  return <button type={type} className={cn(base, variants[variant], className)} {...props} />;
}
