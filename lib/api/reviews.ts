import { apiClient } from "./client";
import { mockReviews } from "./mock";

const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK === "true";

export interface CreateReviewData {
  workerId: string;
  jobId: string;
  rating: number;
  comment?: string;
}

export async function createReview(data: CreateReviewData): Promise<void> {
  if (USE_MOCK) {
    mockReviews.push({
      id: `r${Date.now()}`,
      workerId: data.workerId,
      rating: data.rating,
      comment: data.comment,
      createdAt: new Date().toISOString(),
    });
    return;
  }
  await apiClient.post("/reviews", {
    workerProfileId: data.workerId,
    jobPostId: data.jobId,
    rating: data.rating,
    comment: data.comment,
  });
}
