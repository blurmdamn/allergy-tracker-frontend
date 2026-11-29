import { api } from "./api";
import { meRequest } from "./auth";
import { resyncPushSubscription } from "./push";
import { getLanguage } from "./i18n";

/** После входа: онбординг для новых, иначе — туда, куда шли (или на главную). */
export async function finishLogin(navigate, { isNewUser = false, next = null } = {}) {
  resyncPushSubscription();

  let me = null;
  try {
    me = await meRequest();
  } catch {
    // не страшно — просто без онбординга
  }

  // язык бота и уведомлений — как на сайте, где человек сейчас
  if (me && me.language !== getLanguage()) {
    api.put("/me/notification-settings", { language: getLanguage() }).catch(() => {});
  }

  if (isNewUser || (me && !me.onboarding_completed)) {
    navigate("/onboarding", { replace: true });
    return;
  }

  const target = next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
  navigate(target, { replace: true });
}
