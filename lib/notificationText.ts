import { ID_REFUSAL_REASONS } from "@/constants/idRefusalReasons";
import i18n from "@/lib/i18n";
import type { Notification } from "@/types/api";

/**
 * Says the notification in the app's language, from its type and data. The API
 * also stores it in English, which is shown for a type this app does not know.
 */
export function notificationText(notification: Notification): { title: string; body: string } {
  const { jobTitle, city, reason } = notification.data ?? {};
  switch (notification.type) {
    case "NEW_JOB":
      if (typeof jobTitle === "string" && typeof city === "string") {
        return said("newJob", { jobTitle, city });
      }
      break;
    case "JOB_EXPIRED":
      if (typeof jobTitle === "string") {
        return said("jobExpired", { jobTitle });
      }
      break;
    case "ID_REFUSED":
      if (reason && ID_REFUSAL_REASONS.includes(reason)) {
        return {
          title: i18n.t("notifications.idRefused.title"),
          body: i18n.t(`notifications.idRefused.${reason}`),
        };
      }
      break;
  }
  return { title: notification.title, body: notification.body };
}

function said(type: string, data: Record<string, string>) {
  // Filled in here, in one pass: i18n-js would also fill in a placeholder
  // that happens to be part of a job title.
  const body: string = i18n.get(`notifications.${type}.body`);
  return {
    title: i18n.t(`notifications.${type}.title`),
    body: body.replace(/%\{(\w+)\}/g, (placeholder, name: string) => data[name] ?? placeholder),
  };
}
