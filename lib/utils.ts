import { CATEGORIES } from "@/constants/categories";
import i18n from "@/lib/i18n";
import type { JobStatus, ProposalStatus, User, Worker } from "@/types/api";

export function getFullName(user: Pick<User, "firstName" | "lastName">) {
  return `${user.firstName} ${user.lastName}`.trim();
}

export function getCategoryLabel(key: string): string {
  const category = CATEGORIES.find((c) => c.key === key);
  if (!category) return key;
  return i18n.locale === "sq" ? category.labelSq : category.labelEn;
}

export function getStatusLabel(status: JobStatus | ProposalStatus): string {
  return i18n.t(`status.${status}`);
}

/**
 * Reads a price in lek as people type it: "1500", "1.500", "1 500", "1,500",
 * "1500,50" or "1.500,50". Gives null when it is not clear what was meant,
 * as in "1.5.0", so that nobody offers 1 L by mistake.
 */
export function parsePrice(text: string): number | null {
  const compact = text.replace(/[\s'’]/g, "");
  const cents = /^(.*)([.,])(\d{1,2})$/.exec(compact);
  const whole = cents ? cents[1] : compact;
  if (/^\d+$/.test(whole)) {
    return Number(cents ? `${whole}.${cents[3]}` : whole);
  }
  // Thousands, marked with the one sign that the cents do not use.
  const mark = /[.,]/.exec(whole)?.[0];
  if (!mark || mark === cents?.[2]) return null;
  const [first, ...thousands] = whole.split(mark);
  if (!/^[1-9]\d{0,2}$/.test(first) || !thousands.every((group) => /^\d{3}$/.test(group))) {
    return null;
  }
  const digits = first + thousands.join("");
  return Number(cents ? `${digits}.${cents[3]}` : digits);
}

export function formatPrice(amount: number): string {
  return `${amount.toLocaleString()} L`;
}

/** Lower-cases and drops accents, so "tirane" finds "Tiranë". */
function normalize(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/** Matches a worker by name, business, city, or trade in either language. */
export function matchesSearch(worker: Worker, search: string): boolean {
  const trades = CATEGORIES.filter((c) => worker.categories.includes(c.key));
  const haystack = normalize(
    [
      getFullName(worker.user),
      worker.businessName ?? "",
      ...worker.cities,
      ...trades.flatMap((c) => [c.labelEn, c.labelSq]),
    ].join(" ")
  );
  return normalize(search).split(/\s+/).every((word) => haystack.includes(word));
}
