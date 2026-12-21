import { useCallback, useRef } from "react";
import { useFocusEffect } from "expo-router";

/**
 * Reloads a list when the user comes back to a screen that stayed open in the
 * background. The first visit is skipped because the query loads on its own.
 */
export function useRefreshOnFocus(refetch: () => unknown, enabled = true) {
  const isFirstVisit = useRef(true);

  useFocusEffect(
    useCallback(() => {
      if (isFirstVisit.current) {
        isFirstVisit.current = false;
        return;
      }
      if (enabled) refetch();
    }, [refetch, enabled])
  );
}
