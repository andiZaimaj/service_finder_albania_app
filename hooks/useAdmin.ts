import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import * as adminApi from "@/lib/api/admin";
import { getErrorStatus } from "@/lib/api/errors";
import type { User } from "@/types/api";

const WAITING_WORKERS = ["admin", "waitingWorkers"];

const linkKey = (userId: string) => ["admin", "nationalIdLink", userId];

export function useWaitingWorkers() {
  return useQuery({
    queryKey: WAITING_WORKERS,
    queryFn: adminApi.getWaitingWorkers,
  });
}

/** The link is forgotten as soon as the screen closes. */
export function useNationalIdLink(userId: string) {
  return useQuery({
    queryKey: linkKey(userId),
    queryFn: () => adminApi.getNationalIdLink(userId),
    staleTime: Infinity,
    gcTime: 0,
  });
}

function onDecided(queryClient: QueryClient, userId: string) {
  queryClient.setQueryData<User[]>(WAITING_WORKERS, (workers) =>
    workers?.filter((worker) => worker.id !== userId)
  );
  // Their profile shows whether they are verified.
  queryClient.invalidateQueries({ queryKey: ["worker"] });
  queryClient.invalidateQueries({ queryKey: ["workers"] });
}

/**
 * The worker sent another ID in the meantime, or another admin was faster.
 */
export function isOutdated(error: unknown) {
  const status = getErrorStatus(error);
  return status === 404 || status === 409;
}

/** Shows what is there now. */
function onOutdated(queryClient: QueryClient, error: unknown, userId: string) {
  if (!isOutdated(error)) return;
  queryClient.invalidateQueries({ queryKey: linkKey(userId) });
  queryClient.invalidateQueries({ queryKey: WAITING_WORKERS });
}

export function useVerifyNationalId() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adminApi.verifyNationalId,
    onSuccess: (_, { userId }) => onDecided(queryClient, userId),
    onError: (error, { userId }) => onOutdated(queryClient, error, userId),
  });
}

export function useRefuseNationalId() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adminApi.refuseNationalId,
    onSuccess: (_, { userId }) => onDecided(queryClient, userId),
    onError: (error, { userId }) => onOutdated(queryClient, error, userId),
  });
}
