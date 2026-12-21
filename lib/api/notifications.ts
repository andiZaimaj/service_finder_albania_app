import { apiClient } from "./client";
import { mockNotifications } from "./mock";
import type { Notification, Paginated } from "@/types/api";

const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK === "true";

export async function getNotifications(): Promise<Notification[]> {
  if (USE_MOCK) return mockNotifications.map((n) => ({ ...n }));
  const response = await apiClient.get<Paginated<Notification>>("/notifications", {
    params: { limit: 50 },
  });
  return response.data.items;
}

export async function markAllNotificationsRead(): Promise<void> {
  if (USE_MOCK) {
    mockNotifications.forEach((n) => { n.isRead = true; });
    return;
  }
  await apiClient.patch("/notifications/read-all");
}
