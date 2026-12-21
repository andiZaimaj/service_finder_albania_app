import { apiClient } from "./client";
import type { Subscription } from "@/types/api";

const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK === "true";

/** The worker's plan, or null when they have none. */
export async function getMySubscription(): Promise<Subscription | null> {
  if (USE_MOCK) return null;
  const { data } = await apiClient.get<any>("/subscriptions/me");
  if (data.subscriptionTier !== "BASIC" && data.subscriptionTier !== "PRO") return null;
  return {
    tier: data.subscriptionTier,
    isPaused: data.subscriptionStatus !== "ACTIVE",
    currentPeriodEnd: data.subscriptionExpiresAt ?? undefined,
  };
}

export async function checkout(tier: "BASIC" | "PRO"): Promise<{ url: string }> {
  if (USE_MOCK) return { url: "https://checkout.stripe.com/mock" };
  const response = await apiClient.post<{ url: string }>("/subscriptions/create-checkout", { tier });
  return response.data;
}

export async function cancelSubscription(): Promise<void> {
  if (USE_MOCK) return;
  await apiClient.post("/subscriptions/cancel");
}
