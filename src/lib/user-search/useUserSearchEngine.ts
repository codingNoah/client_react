import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import {
  type UseUserSearchEngineOptions,
  type UseUserSearchEngineReturn,
  type EngineState,
  type SearchSource,
  type UserId,
  type SearchQuery,
} from "./types";
import { useSearchDirectoryMutation } from "@/redux/api/user/userSearchAPI";
import { useSearchMyConnectionsQuery } from "@/redux/api/user/goUserApi";
import type {
  UserBaseApiResponse,
  UserSearchResult,
} from "@/redux/api/auth/userSlice";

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

  // Mutation for directory search; network uses query hook
  const [triggerDirectory] = useSearchDirectoryMutation();

  const emptyQuery: SearchQuery = useMemo(
    () => ({ name: "", expertise: "", location: "" }),
    [],
  );

  const [state, setState] = useState<EngineState>(() => ({
    source: defaultSource,
    query: emptyQuery,
    debouncedQuery: emptyQuery,
    status: "idle",
    users: [],
    error: null,
    selected: [],
    selectedMap: {},
  }));

  const requestSeqRef = useRef(0);
  const debounceTimerRef = useRef<number | null>(null);

  const isEmptyQuery = (q: SearchQuery) =>
    !q.name && !q.expertise && !q.location;

  // --- helpers
  const setQuery = useCallback(
    (q: Partial<SearchQuery> | string) => {
      const patch: Partial<SearchQuery> =
        typeof q === "string" ? { name: q, expertise: "", location: "" } : q;
      setState((s) => ({ ...s, query: { ...s.query, ...patch } }));
      if (debounceTimerRef.current)
        window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = window.setTimeout(() => {
        setState((s) => ({ ...s, debouncedQuery: { ...s.query, ...patch } }));
      }, debounceMs);
    },
    [debounceMs],
  );

  const setSource = useCallback((src: SearchSource) => {
    setState((s) => ({ ...s, source: src }));
  }, []);

  const clearQuery = useCallback(
    () => setQuery({ name: "", expertise: "", location: "" }),
    [setQuery],
  );

  const performSearch = useCallback(
    async (query: SearchQuery, localSeq: number) => {
      try {
        // directory: build a combined query string from fields
        const combined = [query.name, query.expertise, query.location]
          .filter(Boolean)
          .join(" ")
          .trim();
        const res = await triggerDirectory({ query: combined }).unwrap();
        // Ignore stale responses
        if (localSeq !== requestSeqRef.current) return;
        const users: UserBaseApiResponse[] = (
          (res?.data ?? []) as UserSearchResult[]
        ).map((r) => ({
          id: r.id,
          name: r.displayName || r.email || "",
          email: r.email,
          phone: r.phone,
          location: r.location,
          expertise: r.expertise,
          img: r.img,
          hide_email: false,
          hide_number: false,
        }));
        setState((s) => ({ ...s, status: "success", users, error: null }));
      } catch (e: any) {
        if (localSeq !== requestSeqRef.current) return;
        const message =
          e?.data?.message || e?.error || e?.message || "Search failed";
        setState((s) => ({ ...s, status: "error", error: message }));
      }
    },
    [triggerDirectory],
  );

  // Network query hook (runs when in network mode and query not empty)
  const netShouldRun =
    state.source === "network" && !isEmptyQuery(state.debouncedQuery);
  const {
    data: netData,
    isFetching: netFetching,
    isError: netIsError,
    error: netError,
    refetch: netRefetch,
  } = useSearchMyConnectionsQuery(
    {
      name: state.debouncedQuery.name || undefined,
      expertise: state.debouncedQuery.expertise || undefined,
      city: state.debouncedQuery.location || undefined,
    },
    { skip: !netShouldRun },
  );

  // Reflect network hook status into engine state
  useEffect(() => {
    if (!netShouldRun) return;
    if (netFetching) {
      setState((s) => ({ ...s, status: "searching", error: null }));
    }
    if (netData) {
      const users: UserBaseApiResponse[] = (netData?.data ?? [])
        .map((c) =>
          c.userAPI.length > 0 ? { ...c.userAPI[0], id: c.id } : null,
        )
        .filter(Boolean) as UserBaseApiResponse[];
      setState((s) => ({ ...s, status: "success", users, error: null }));
    }
    if (netIsError) {
      const message =
        (netError as any)?.data?.message ||
        (netError as any)?.error ||
        (netError as any)?.message ||
        "Search failed";
      setState((s) => ({ ...s, status: "error", error: message }));
    }
  }, [netShouldRun, netFetching, netData, netIsError, netError]);

  // Effect: run a search when debouncedQuery or source changes (directory)
  useEffect(() => {
    const q = state.debouncedQuery;
    const empty = isEmptyQuery(q);
    if (empty) {
      // Empty query → idle and clear list
      setState((s) => ({ ...s, status: "idle", users: [], error: null }));
      return;
    }
    if (state.source === "network") {
      // handled by network hook
      return;
    }
    setState((s) => ({ ...s, status: "searching", error: null }));
    const nextSeq = requestSeqRef.current + 1;
    requestSeqRef.current = nextSeq;
    void performSearch(q, nextSeq);
  }, [state.debouncedQuery, state.source, performSearch]);

  // reload: re-run the current effective query
  const reload = useCallback(() => {
    const q = state.debouncedQuery;
    const empty = isEmptyQuery(q);
    if (empty) return;
    setState((s) => ({ ...s, status: "searching", error: null }));
    if (state.source === "network") {
      void netRefetch();
      return;
    }
    const nextSeq = requestSeqRef.current + 1;
    requestSeqRef.current = nextSeq;
    void performSearch(q, nextSeq);
  }, [state.debouncedQuery, state.source, performSearch, netRefetch]);

  // --- selection helpers
  const isSelected = useCallback(
    (id: UserId) => !!state.selectedMap[id],
    [state.selectedMap],
  );

  const addUser = useCallback((u: UserBaseApiResponse) => {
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

  const toggleSelect = useCallback((u: UserBaseApiResponse) => {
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
        query: emptyQuery,
        debouncedQuery: emptyQuery,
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
    [defaultSource, emptyQuery],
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
