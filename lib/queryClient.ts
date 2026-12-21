import { QueryClient } from "@tanstack/react-query";
import { getErrorStatus } from "@/lib/api/errors";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Retrying cannot fix a 4xx answer, it only delays the message.
      retry: (failureCount, error) => {
        const status = getErrorStatus(error);
        return failureCount < 2 && (status === undefined || status >= 500);
      },
      refetchOnWindowFocus: false,
    },
  },
});
