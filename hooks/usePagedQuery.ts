import { useMemo } from "react";
import { keepPreviousData, useInfiniteQuery, type QueryKey } from "@tanstack/react-query";
import type { Paginated } from "@/types/api";

interface PagedQueryOptions<T> {
  queryKey: QueryKey;
  fetchPage: (page: number) => Promise<Paginated<T>>;
  staleTime?: number;
}

/** Loads a long list page by page. `loadMore` can be called on every scroll to the end. */
export function usePagedQuery<T extends { id: string }>({
  queryKey,
  fetchPage,
  staleTime,
}: PagedQueryOptions<T>) {
  const query = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) => fetchPage(pageParam),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page < last.totalPages ? last.page + 1 : undefined),
    // Keeps the old results on screen while a new filter or search loads.
    placeholderData: keepPreviousData,
    staleTime,
  });
  const { data, hasNextPage, isFetching, isFetchNextPageError, fetchNextPage } = query;

  const items = useMemo(() => {
    // A new entry pushes the others down, so the next page can repeat one.
    const byId = new Map<string, T>();
    data?.pages.forEach((page) => page.items.forEach((item) => byId.set(item.id, item)));
    return [...byId.values()];
  }, [data]);

  return {
    items,
    total: data?.pages.at(-1)?.total,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
    isRefreshing: query.isRefetching && !query.isPlaceholderData,
    loadMore: () => {
      if (hasNextPage && !isFetching && !isFetchNextPageError) fetchNextPage();
    },
    isLoadingMore: query.isFetchingNextPage,
    loadMoreError: isFetchNextPageError ? query.error : null,
    retryLoadMore: () => fetchNextPage(),
  };
}
