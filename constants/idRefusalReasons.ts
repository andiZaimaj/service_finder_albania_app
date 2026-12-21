import type { IdRefusalReason } from "@/types/api";

/** Why an admin can refuse a worker's ID. The API knows the same reasons. */
export const ID_REFUSAL_REASONS: readonly IdRefusalReason[] = ["UNREADABLE", "WRONG_DOCUMENT", "NAME_MISMATCH"];
