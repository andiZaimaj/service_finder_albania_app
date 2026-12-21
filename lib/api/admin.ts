import { apiClient } from "./client";
import { mockIdPhoto, mockWorkers } from "./mock";
import type { IdRefusalReason, NationalIdLink, User } from "@/types/api";

const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK === "true";

/** The workers whose ID waits for a check. */
export async function getWaitingWorkers(): Promise<User[]> {
  if (USE_MOCK) {
    return mockWorkers
      .filter((w) => w.nationalIdStatus === "UPLOADED")
      .map((w) => ({ ...w.user, email: "", role: "WORKER" }));
  }
  const response = await apiClient.get<any[]>("/admin/users", {
    params: { nationalIdStatus: "UPLOADED" },
  });
  return response.data
    .filter((raw) => raw.isActive)
    .map((raw) => ({
      id: raw.id,
      email: raw.email,
      firstName: raw.firstName,
      lastName: raw.lastName,
      phone: raw.phone ?? undefined,
      role: raw.role,
    }));
}

/**
 * A link to the ID of a worker. It works for a few minutes, for everyone who
 * has it, so do not store it: ask for a new one each time.
 */
export async function getNationalIdLink(userId: string): Promise<NationalIdLink> {
  if (USE_MOCK) return { url: mockIdPhoto, fileId: "mock-file" };
  const response = await apiClient.get<NationalIdLink>(`/admin/users/${userId}/national-id`);
  return { url: response.data.url, fileId: response.data.fileId };
}

/** What an admin decides about the file that they have seen. */
export interface IdDecision {
  userId: string;
  fileId: string;
}

export async function verifyNationalId({ userId, fileId }: IdDecision): Promise<void> {
  if (USE_MOCK) {
    const worker = mockWorkers.find((w) => w.userId === userId);
    if (!worker) throw new Error("Worker not found");
    Object.assign(worker, { verified: true, nationalIdStatus: "VERIFIED" });
    return;
  }
  await apiClient.patch(`/admin/users/${userId}/verify-id`, { fileId });
}

/** Deletes the ID, and tells the worker why, so that they can send another one. */
export async function refuseNationalId({
  userId,
  fileId,
  reason,
}: IdDecision & { reason: IdRefusalReason }): Promise<void> {
  if (USE_MOCK) {
    const worker = mockWorkers.find((w) => w.userId === userId);
    if (!worker) throw new Error("Worker not found");
    Object.assign(worker, { nationalIdStatus: "NONE" });
    return;
  }
  await apiClient.patch(`/admin/users/${userId}/refuse-id`, { fileId, reason });
}
