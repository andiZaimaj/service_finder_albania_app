import { apiClient } from "./client";
import { getCategoryIds } from "./categories";
import { mockWorkers, mockReviews } from "./mock";
import type { Paginated, Review, Worker } from "@/types/api";

const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK === "true";

export interface WorkerFilters {
  category?: string;
  city?: string;
}

export interface WorkerProfileData {
  businessName: string;
  bio: string;
  cities: string[];
  categories: string[];
}

function mapWorker(raw: any): Worker {
  return {
    id: raw.id,
    userId: raw.userId,
    user: {
      id: raw.userId,
      firstName: raw.user?.firstName ?? "",
      lastName: raw.user?.lastName ?? "",
      phone: raw.user?.phone ?? undefined,
    },
    bio: raw.bio ?? "",
    businessName: raw.businessName || undefined,
    cities: raw.cities.map((c: any) => c.city),
    categories: raw.categories.map((c: any) => c.category.slug),
    rating: Number(raw.averageRating),
    reviewCount: raw.totalReviews,
    verified: raw.isIdVerified,
  };
}

export async function getWorkers(filters?: WorkerFilters): Promise<Worker[]> {
  if (USE_MOCK) {
    return mockWorkers.filter(
      (w) =>
        (!filters?.category || w.categories.includes(filters.category)) &&
        (!filters?.city || w.cities.includes(filters.city))
    );
  }
  const response = await apiClient.get<any[]>("/workers", { params: filters });
  return response.data.map(mapWorker);
}

export async function getWorker(id: string): Promise<Worker> {
  if (USE_MOCK) {
    const worker = mockWorkers.find((w) => w.id === id);
    if (!worker) throw new Error("Worker not found");
    return worker;
  }
  const response = await apiClient.get<any>(`/workers/${id}`);
  return mapWorker(response.data);
}

export async function getWorkerReviews(workerId: string): Promise<Review[]> {
  if (USE_MOCK) {
    return mockReviews.filter((r) => r.workerId === workerId);
  }
  const response = await apiClient.get<Paginated<any>>(`/workers/${workerId}/reviews`);
  return response.data.items.map((raw) => ({
    id: raw.id,
    workerId: raw.workerProfileId,
    client: raw.client,
    rating: raw.rating,
    comment: raw.comment ?? undefined,
    createdAt: raw.createdAt,
  }));
}

export async function getMyWorkerProfile(): Promise<Worker> {
  if (USE_MOCK) return mockWorkers[0];
  const response = await apiClient.get<any>("/workers/me");
  return mapWorker(response.data);
}

export async function updateMyWorkerProfile(data: WorkerProfileData): Promise<Worker> {
  if (USE_MOCK) {
    Object.assign(mockWorkers[0], data);
    return mockWorkers[0];
  }
  const { categories, ...rest } = data;
  const response = await apiClient.patch<any>("/workers/me", {
    ...rest,
    categoryIds: await getCategoryIds(categories),
  });
  return mapWorker(response.data);
}
