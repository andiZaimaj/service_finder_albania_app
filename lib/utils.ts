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
