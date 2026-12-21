import { apiClient } from "./client";
import { getCategoryIds } from "./categories";
import { mockJobs, mockPage } from "./mock";
import type { Job, Paginated } from "@/types/api";

const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK === "true";

export interface JobFilters {
  category?: string;
  city?: string;
}

export interface CreateJobData {
  title: string;
  description: string;
  category: string;
  city: string;
}

export function mapJob(raw: any): Job {
  return {
    id: raw.id,
    title: raw.title,
    description: raw.description,
    category: raw.category?.slug ?? "",
    city: raw.city,
    status: raw.status,
    expiresAt: raw.expiresAt,
    clientId: raw.clientId,
    client: raw.client,
    proposalCount: raw.proposalCount,
    proposals: raw.proposals?.map((p: any) => ({
      id: p.id,
      jobId: raw.id,
      message: p.message,
      priceEstimate: Number(p.priceEstimate),
      status: p.status,
      createdAt: p.createdAt,
    })),
    createdAt: raw.createdAt,
  };
}

export async function getMyJobs(): Promise<Job[]> {
  if (USE_MOCK) return [...mockJobs];
  const response = await apiClient.get<Paginated<any>>("/jobs/mine", { params: { limit: 100 } });
  return response.data.items.map(mapJob);
}

export async function getBrowseJobs(filters: JobFilters, page: number): Promise<Paginated<Job>> {
  if (USE_MOCK) {
    let jobs = mockJobs.filter((j) => j.status === "OPEN");
    if (filters.category) jobs = jobs.filter((j) => j.category === filters.category);
    if (filters.city) jobs = jobs.filter((j) => j.city === filters.city);
    return mockPage(jobs);
  }
  const [categoryId] = filters.category ? await getCategoryIds([filters.category]) : [];
  const response = await apiClient.get<Paginated<any>>("/jobs", {
    params: { categoryId, city: filters.city, page },
  });
  return { ...response.data, items: response.data.items.map(mapJob) };
}

export async function getJob(id: string): Promise<Job> {
  if (USE_MOCK) {
    const job = mockJobs.find((j) => j.id === id);
    if (!job) throw new Error("Job not found");
    return job;
  }
  const response = await apiClient.get<any>(`/jobs/${id}`);
  return mapJob(response.data);
}

export async function createJob(data: CreateJobData): Promise<Job> {
  if (USE_MOCK) {
    const job: Job = {
      id: `j${Date.now()}`,
      ...data,
      status: "OPEN",
      clientId: "c1",
      proposalCount: 0,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
    };
    mockJobs.push(job);
    return job;
  }
  const { category, ...rest } = data;
  const [categoryId] = await getCategoryIds([category]);
  const response = await apiClient.post<any>("/jobs", { ...rest, categoryId });
  return mapJob(response.data);
}
