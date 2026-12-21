import { useState } from "react";
import type { ImagePickerAsset } from "expo-image-picker";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as workersApi from "@/lib/api/workers";
import { usePagedQuery } from "./usePagedQuery";
import type { Worker } from "@/types/api";

const FIVE_MINUTES = 1000 * 60 * 5;

export function useWorkers(filters: workersApi.WorkerFilters) {
  return usePagedQuery({
    queryKey: ["workers", filters],
    fetchPage: (page) => workersApi.getWorkers(filters, page),
    staleTime: FIVE_MINUTES,
  });
}

export function useSavedWorkers(ids: string[]) {
  return useQuery({
    queryKey: ["workers", "saved", ids],
    queryFn: () => workersApi.getWorkersByIds(ids),
    enabled: ids.length > 0,
    staleTime: FIVE_MINUTES,
    placeholderData: keepPreviousData,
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

export function useUploadNationalId() {
  const queryClient = useQueryClient();
  const [progress, setProgress] = useState(0);
  const mutation = useMutation({
    mutationFn: (photo: ImagePickerAsset) => workersApi.uploadNationalId(photo, setProgress),
    onMutate: () => setProgress(0),
    onSuccess: (nationalIdStatus) =>
      queryClient.setQueryData<Worker>(
        ["myWorkerProfile"],
        (worker) => worker && { ...worker, nationalIdStatus }
      ),
    // The ID may have been verified in the meantime.
    onError: () => queryClient.invalidateQueries({ queryKey: ["myWorkerProfile"] }),
  });
  return { ...mutation, progress };
}
