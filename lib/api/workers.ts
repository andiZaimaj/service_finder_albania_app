import type { ImagePickerAsset } from "expo-image-picker";
import { apiClient } from "./client";
import { getCategoryIds } from "./categories";
import { mockPage, mockWorkers, mockReviews } from "./mock";
import { matchesSearch } from "@/lib/utils";
import type { NationalIdStatus, Paginated, Review, Worker } from "@/types/api";

const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK === "true";

export interface WorkerFilters {
  category?: string;
  city?: string;
  /** Words from the name, business, city or trade, in either language. */
  search?: string;
}

/** The most ids the API accepts in one request. */
const MAX_IDS = 100;

/** Photos can take a while over a slow connection. */
const UPLOAD_TIMEOUT = 1000 * 60 * 5;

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
    nationalIdStatus: raw.nationalIdStatus,
  };
}

export async function getWorkers(filters: WorkerFilters, page: number): Promise<Paginated<Worker>> {
  if (USE_MOCK) {
    return mockPage(
      mockWorkers.filter(
        (w) =>
          (!filters.category || w.categories.includes(filters.category)) &&
          (!filters.city || w.cities.includes(filters.city)) &&
          (!filters.search || matchesSearch(w, filters.search))
      )
    );
  }
  const response = await apiClient.get<Paginated<any>>("/workers", { params: { ...filters, page } });
  return { ...response.data, items: response.data.items.map(mapWorker) };
}

export async function getWorkersByIds(ids: string[]): Promise<Worker[]> {
  if (USE_MOCK) return mockWorkers.filter((w) => ids.includes(w.id));

  const batches: string[][] = [];
  for (let i = 0; i < ids.length; i += MAX_IDS) batches.push(ids.slice(i, i + MAX_IDS));
  const responses = await Promise.all(
    batches.map((batch) =>
      apiClient.get<Paginated<any>>("/workers", {
        params: { ids: batch.join(","), limit: MAX_IDS },
      })
    )
  );
  return responses.flatMap((response) => response.data.items.map(mapWorker));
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

/** Sends a photo of your ID card. `onProgress` gets how much is sent, from 0 to 1. */
export async function uploadNationalId(
  photo: ImagePickerAsset,
  onProgress: (sent: number) => void
): Promise<NationalIdStatus> {
  if (USE_MOCK) return "UPLOADED";
  const form = new FormData();
  // Browsers give a File. On a phone, React Native reads the photo from its address.
  const file = photo.file ?? { uri: photo.uri, name: "id", type: photo.mimeType ?? "image/jpeg" };
  form.append("file", file as Blob);
  const response = await apiClient.post<{ nationalIdStatus: NationalIdStatus }>(
    "/workers/me/upload-id",
    form,
    {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: UPLOAD_TIMEOUT,
      onUploadProgress: (event) => onProgress(event.progress ?? 0),
    }
  );
  return response.data.nationalIdStatus;
}
