import React, { useCallback, useMemo, useRef, useState } from "react";
import { useReiDirectoryQuery } from "@/redux/api/user/reiAPI";
import type { TUserProfile } from "@/redux/api/user/userType";
import { ReiDirectoryContext } from "./internalContext";

// ----- Types -----
export type ReiDirectoryFilters = {
  name?: string;
  city?: string;
  expertise?: string;
};

export interface ReiDirectoryContextValue {
  // Raw (editable) filters bound to UI inputs
  filters: ReiDirectoryFilters;
  // Filters actually applied to the query (debounced)
  appliedFilters: ReiDirectoryFilters;
  setFilter: (key: keyof ReiDirectoryFilters, value: string) => void;
  updateFilters: (partial: Partial<ReiDirectoryFilters>) => void;
  resetFilters: () => void;

  // Data from first (current) query only
  users: TUserProfile[];
  lastEvaluatedKey: string | null | undefined;

  // Network state
  isLoading: boolean; // initial load
  isFetching: boolean; // any fetching state
  error: unknown;
  refetch: () => void;
}

// Debounce delay for applying filters to query
const FILTER_DEBOUNCE_MS = 400;

export const ReiDirectoryProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [filters, setFilters] = useState<ReiDirectoryFilters>({});
  const [appliedFilters, setAppliedFilters] = useState<ReiDirectoryFilters>({});
  const debounceTimerRef = useRef<number | null>(null);

  // Apply debounce when filters change
  React.useEffect(() => {
    if (debounceTimerRef.current) {
      window.clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = window.setTimeout(() => {
      setAppliedFilters((prev) => {
        // Avoid state update if shallow equal to prevent re-query
        const changed = Object.keys(filters).some(
          (k) => (filters as any)[k] !== (prev as any)[k],
        );
        return changed ? filters : prev;
      });
    }, FILTER_DEBOUNCE_MS);
    return () => {
      if (debounceTimerRef.current)
        window.clearTimeout(debounceTimerRef.current);
    };
  }, [filters]);

  // Build query args only if any filter has a non-empty value
  const queryArgs = useMemo(() => {
    const hasAny = Object.values(appliedFilters).some(
      (v) => v && v.trim().length > 0,
    );
    return hasAny ? appliedFilters : undefined;
  }, [appliedFilters]);

  const { data, isLoading, isFetching, error, refetch } =
    useReiDirectoryQuery(queryArgs);

  const users = (data?.data?.users || data?.data?.userAPI) ?? [];
  const lastEvaluatedKey = data?.data?.lastEvaluatedKey;

  const setFilter = useCallback(
    (key: keyof ReiDirectoryFilters, value: string) => {
      setFilters((prev) => ({ ...prev, [key]: value || undefined }));
    },
    [],
  );

  const updateFilters = useCallback((partial: Partial<ReiDirectoryFilters>) => {
    setFilters((prev) => ({ ...prev, ...partial }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({});
    setAppliedFilters({});
  }, []);

  const value: ReiDirectoryContextValue = {
    filters,
    appliedFilters,
    setFilter,
    updateFilters,
    resetFilters,
    users,
    lastEvaluatedKey,
    isLoading,
    isFetching,
    error,
    refetch,
  };

  return (
    <ReiDirectoryContext.Provider value={value}>
      {children}
    </ReiDirectoryContext.Provider>
  );
};
// Hooks moved to separate file to keep this file component-only for fast refresh.
