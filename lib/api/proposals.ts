import { apiClient } from "./client";
import { mapJob } from "./jobs";
import { mockJobs, mockProposals } from "./mock";
import type { Proposal } from "@/types/api";

const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK === "true";

export async function getJobProposals(jobId: string): Promise<Proposal[]> {
  if (USE_MOCK) return mockProposals.filter((p) => p.jobId === jobId);
  const response = await apiClient.get<any[]>(`/jobs/${jobId}/proposals`);
  return response.data.map((raw) => ({
    id: raw.id,
    jobId,
    message: raw.message,
    priceEstimate: Number(raw.priceEstimate),
    status: raw.status,
    createdAt: raw.createdAt,
    worker: {
      id: raw.worker.id,
      userId: raw.worker.userId,
      name: raw.worker.name,
      rating: Number(raw.worker.averageRating),
      reviewCount: raw.worker.totalReviews,
    },
  }));
}

export async function submitProposal(
  jobId: string,
  data: { message: string; priceEstimate: number },
): Promise<void> {
  if (USE_MOCK) {
    mockProposals.push({
      id: `p${Date.now()}`,
      jobId,
      message: data.message,
      priceEstimate: data.priceEstimate,
      status: "PENDING",
      createdAt: new Date().toISOString(),
    });
    return;
  }
  await apiClient.post(`/jobs/${jobId}/proposals`, data);
}

export async function updateProposalStatus(
  proposalId: string,
  status: "ACCEPTED" | "REJECTED",
): Promise<void> {
  if (USE_MOCK) {
    const proposal = mockProposals.find((p) => p.id === proposalId);
    if (!proposal) throw new Error("Proposal not found");
    proposal.status = status;
    return;
  }
  const action = status === "ACCEPTED" ? "accept" : "reject";
  await apiClient.post(`/proposals/${proposalId}/${action}`);
}

export async function getMyProposals(): Promise<Proposal[]> {
  if (USE_MOCK) {
    return mockProposals.map((p) => ({ ...p, job: mockJobs.find((j) => j.id === p.jobId) }));
  }
  const response = await apiClient.get<any[]>("/proposals/mine");
  return response.data.map((raw) => ({
    id: raw.id,
    jobId: raw.jobPostId,
    job: mapJob(raw.jobPost),
    message: raw.message,
    priceEstimate: Number(raw.priceEstimate),
    status: raw.status,
    createdAt: raw.createdAt,
  }));
}
