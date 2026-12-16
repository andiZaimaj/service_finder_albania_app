import { useMutation, useQuery } from "@tanstack/react-query";
import * as subscriptionsApi from "@/lib/api/subscriptions";

export function useMySubscription() {
  return useQuery({
    queryKey: ["mySubscription"],
    queryFn: subscriptionsApi.getMySubscription,
  });
}

export function useCheckout() {
  return useMutation({ mutationFn: subscriptionsApi.checkout });
}

export function useCancelSubscription() {
  return useMutation({ mutationFn: subscriptionsApi.cancelSubscription });
}
