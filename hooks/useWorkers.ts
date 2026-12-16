import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as workersApi from "@/lib/api/workers";
import { matchesSearch } from "@/lib/utils";
import type { Worker } from "@/types/api";

const FIVE_MINUTES = 1000 * 60 * 5;

export function useWorkers(filters: workersApi.WorkerFilters = {}, search = "") {
  const term = search.trim();
  return useQuery({
    queryKey: ["workers", filters],
    queryFn: () => workersApi.getWorkers(filters),
    staleTime: FIVE_MINUTES,
    select: useCallback(
      (workers: Worker[]) => (term ? workers.filter((w) => matchesSearch(w, term)) : workers),
      [term]
    ),
  });
}

export function useWorker(id: string) {
  return useQuery({
    queryKey: ["worker", id],
    queryFn: () => workersApi.getWorker(id),
    enabled: !!id,
  });
}

export function useWorkerReviews(workerId: string) {
  return useQuery({
    queryKey: ["workerReviews", workerId],
    queryFn: () => workersApi.getWorkerReviews(workerId),
    enabled: !!workerId,
  });
}

export function useMyWorkerProfile() {
  return useQuery({
    queryKey: ["myWorkerProfile"],
    queryFn: workersApi.getMyWorkerProfile,
  });
}

export function useUpdateMyWorkerProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: workersApi.updateMyWorkerProfile,
    onSuccess: (worker) => {
      queryClient.setQueryData(["myWorkerProfile"], worker);
      queryClient.invalidateQueries({ queryKey: ["worker", worker.id] });
      queryClient.invalidateQueries({ queryKey: ["workers"] });
    },
  });
}
