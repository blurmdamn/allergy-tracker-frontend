import { Link } from "react-router-dom";
import { LEGAL } from "../lib/legalContent";
import { getLanguage } from "../lib/i18n";

/** Ссылки на политику конфиденциальности и условия использования. */
export default function LegalLinks({ className = "" }) {
  const language = getLanguage();
  const title = (type) => (LEGAL[type][language] || LEGAL[type].ru).title;

  return (
    <nav className={`flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-slate-500 ${className}`}>
      <Link to="/privacy" className="hover:text-slate-800 hover:underline">
        {title("privacy")}
      </Link>
      <Link to="/terms" className="hover:text-slate-800 hover:underline">
        {title("terms")}
      </Link>
    </nav>
  );
}
