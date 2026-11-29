import { cn } from "../../lib/cn";

export default function Input({ className, ...props }) {
  return (
    <input
      className={cn(
        "min-h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition",
        "focus:border-emerald-500 focus:ring-4 focus:ring-emerald-600/15",
        "placeholder:text-slate-400",
        className
      )}
      {...props}
    />
  );
}
