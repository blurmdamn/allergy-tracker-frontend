import { useState } from "react";
import Input from "../ui/Input";
import { getLanguage, t } from "../../lib/i18n";

export default function PasswordInput({ id, ...props }) {
  const [visible, setVisible] = useState(false);
  const language = getLanguage();

  return (
    <div className="relative">
      <Input id={id} type={visible ? "text" : "password"} className="pr-24" {...props} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="absolute inset-y-1 right-1 rounded-xl px-3 text-sm font-semibold text-emerald-700 hover:bg-slate-100"
      >
        {visible ? t("auth.hide", language) : t("auth.show", language)}
      </button>
    </div>
  );
}
