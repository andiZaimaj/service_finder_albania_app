import axios from "axios";
import i18n from "@/lib/i18n";

export function getErrorStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}

/** Turns any failed request into a sentence that can be shown to the user. */
export function getErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) return i18n.t("common.error");
  if (!error.response) return i18n.t("errors.network");
  if (error.response.status === 429) return i18n.t("errors.tooManyAttempts");
  if (error.response.status >= 500) return i18n.t("common.error");

  // The API answers with a string, or a list of strings for validation errors.
  const message = error.response.data?.message;
  const first = Array.isArray(message) ? message[0] : message;
  return typeof first === "string" && first ? first : i18n.t("common.error");
}
