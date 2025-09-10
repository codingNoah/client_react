import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import {
  type UseUserSearchEngineOptions,
  type UseUserSearchEngineReturn,
  type EngineState,
  type SearchSource,
  type UserId,
} from "./types";
import {
  useSearchDirectoryMutation,
  useSearchNetworkMutation,
} from "@/redux/api/user/userSearchAPI";

/**
 * Headless user search engine hook.
 * - Uses RTK Query mutations internally (directory | network)
 * - Debounced search with last-in-wins semantics
 * - Manages selection (array + O(1) map)
 * - Provides reset() to clear state
 */
export function useUserSearchEngine(
  opts: UseUserSearchEngineOptions = {},
): UseUserSearchEngineReturn {
  const { defaultSource = "directory", debounceMs = 300 } = opts;

  // Mutation triggers (hard-wired, not passed by caller)
  const [triggerDirectory] = useSearchDirectoryMutation();
  const [triggerNetwork] = useSearchNetworkMutation();

  const [state, setState] = useState<EngineState>(() => ({
    source: defaultSource,
    query: "",
    debouncedQuery: "",
    status: "idle",
    users: [],
    error: null,
    selected: [],
    selectedMap: {},
  }));

  const requestSeqRef = useRef(0);
  const debounceTimerRef = useRef<number | null>(null);

  // --- helpers
  const setQuery = useCallback(
    (q: string) => {
      setState((s) => ({ ...s, query: q }));
      if (debounceTimerRef.current)
        window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = window.setTimeout(() => {
        setState((s) => ({ ...s, debouncedQuery: q }));
      }, debounceMs);
    },
    [debounceMs],
  );

  const setSource = useCallback((src: SearchSource) => {
    setState((s) => ({ ...s, source: src }));
  }, []);

  const clearQuery = useCallback(() => setQuery(""), [setQuery]);

  const performSearch = useCallback(
    async (query: string, src: SearchSource, localSeq: number) => {
      try {
        const trigger = src === "directory" ? triggerDirectory : triggerNetwork;
        const res = await trigger({ query }).unwrap();
        // Ignore stale responses
        if (localSeq !== requestSeqRef.current) return;
        const users = res?.data ?? [];
        setState((s) => ({ ...s, status: "success", users, error: null }));
      } catch (e: any) {
        if (localSeq !== requestSeqRef.current) return;
        const message =
          e?.data?.message || e?.error || e?.message || "Search failed";
        setState((s) => ({ ...s, status: "error", error: message }));
      }
    },
    [triggerDirectory, triggerNetwork],
  );

  // Effect: run a search when debouncedQuery or source changes
  useEffect(() => {
    const q = state.debouncedQuery.trim();
    if (!q) {
      // Empty query → idle and clear list
      setState((s) => ({ ...s, status: "idle", users: [], error: null }));
      return;
    }
    setState((s) => ({ ...s, status: "searching", error: null }));
    const nextSeq = requestSeqRef.current + 1;
    requestSeqRef.current = nextSeq;
    void performSearch(q, state.source, nextSeq);
  }, [state.debouncedQuery, state.source, performSearch]);

  // reload: re-run the current effective query
  const reload = useCallback(() => {
    const q = state.debouncedQuery.trim();
    if (!q) return;
    setState((s) => ({ ...s, status: "searching", error: null }));
    const nextSeq = requestSeqRef.current + 1;
    requestSeqRef.current = nextSeq;
    void performSearch(q, state.source, nextSeq);
  }, [state.debouncedQuery, state.source, performSearch]);

  // --- selection helpers
  const isSelected = useCallback(
    (id: UserId) => !!state.selectedMap[id],
    [state.selectedMap],
  );

  const addUser = useCallback((u: any) => {
    setState((s) => {
      if (s.selectedMap[u.id]) return s;
      return {
        ...s,
        selected: [...s.selected, u],
        selectedMap: { ...s.selectedMap, [u.id]: true },
      };
    });
  }, []);

  const removeUser = useCallback((id: UserId) => {
    setState((s) => {
      if (!s.selectedMap[id]) return s;
      const filtered = s.selected.filter((x) => x.id !== id);
      const { [id]: _omit, ...rest } = s.selectedMap;
      return { ...s, selected: filtered, selectedMap: rest };
    });
  }, []);

  const toggleSelect = useCallback((u: any) => {
    setState((s) => {
      if (s.selectedMap[u.id]) {
        const filtered = s.selected.filter((x) => x.id !== u.id);
        const { [u.id]: _omit, ...rest } = s.selectedMap;
        return { ...s, selected: filtered, selectedMap: rest };
      }
      return {
        ...s,
        selected: [...s.selected, u],
        selectedMap: { ...s.selectedMap, [u.id]: true },
      };
    });
  }, []);

  const clearSelection = useCallback(() => {
    setState((s) => ({ ...s, selected: [], selectedMap: {} }));
  }, []);

  const reset = useCallback(
    (opts?: { keepSelection?: boolean }) => {
      setState((s) => ({
        source: defaultSource,
        query: "",
        debouncedQuery: "",
        status: "idle",
        users: [],
        error: null,
        selected: opts?.keepSelection ? s.selected : [],
        selectedMap: opts?.keepSelection ? s.selectedMap : {},
      }));
      requestSeqRef.current += 1; // invalidate any in-flight responses
      if (debounceTimerRef.current) {
        window.clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    },
    [defaultSource],
  );

  const selectionCount = state.selected.length;
  const isLoading = state.status === "searching";

  return useMemo<UseUserSearchEngineReturn>(
    () => ({
      state,
      setSource,
      setQuery,
      clearQuery,
      reload,
      toggleSelect,
      addUser,
      removeUser,
      clearSelection,
      isSelected,
      selectionCount,
      isLoading,
      reset,
    }),
    [
      state,
      setSource,
      setQuery,
      clearQuery,
      reload,
      toggleSelect,
      addUser,
      removeUser,
      clearSelection,
      isSelected,
      selectionCount,
      isLoading,
      reset,
    ],
  );
}
