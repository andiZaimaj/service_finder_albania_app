import { useMutation, useQueryClient } from "@tanstack/react-query";
import * as reviewsApi from "@/lib/api/reviews";

export function useCreateReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: reviewsApi.createReview,
    onSuccess: (_, { workerId }) => {
      queryClient.invalidateQueries({ queryKey: ["worker", workerId] });
      queryClient.invalidateQueries({ queryKey: ["workerReviews", workerId] });
      queryClient.invalidateQueries({ queryKey: ["workers"] });
    },
  });
}
