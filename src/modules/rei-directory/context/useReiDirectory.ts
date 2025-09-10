import { useContext } from "react";
import { ReiDirectoryContext } from "./internalContext";
import type { ReiDirectoryContextValue } from "./ReiDirectoryContext";

export function useReiDirectoryContext(): ReiDirectoryContextValue {
  const ctx = useContext(ReiDirectoryContext);
  if (!ctx) {
    throw new Error(
      "useReiDirectoryContext must be used within a ReiDirectoryProvider",
    );
  }
  return ctx;
}

export function useReiDirectoryData() {
  const { users, lastEvaluatedKey, isLoading, isFetching, error } =
    useReiDirectoryContext();
  return { users, lastEvaluatedKey, isLoading, isFetching, error };
}
