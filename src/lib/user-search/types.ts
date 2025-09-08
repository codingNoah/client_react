import type { UserSearchResult } from "@/redux/api/auth/userSlice";

// Public, UI-friendly types for the headless search engine

export type SearchSource = "network" | "directory";
export type UserId = string;

export type EngineStatus = "idle" | "searching" | "success" | "error";

export interface EngineState {
  source: SearchSource;
  query: string;
  debouncedQuery: string;
  status: EngineStatus;
  users: UserSearchResult[];
  error?: string | null;

  // selection state
  selected: UserSearchResult[];
  selectedMap: Record<UserId, true>;
}

export interface UseUserSearchEngineOptions {
  /** Default source to search in; defaults to "directory" */
  defaultSource?: SearchSource;
  /** Debounce duration in ms; defaults to 300 */
  debounceMs?: number;
}

export interface UseUserSearchEngineReturn {
  state: EngineState;

  // search controls
  setSource: (s: SearchSource) => void;
  setQuery: (q: string) => void;
  clearQuery: () => void;
  reload: () => void;

  // selection controls
  toggleSelect: (u: UserSearchResult) => void;
  addUser: (u: UserSearchResult) => void;
  removeUser: (id: UserId) => void;
  clearSelection: () => void;
  isSelected: (id: UserId) => boolean;
  selectionCount: number;

  // flags
  isLoading: boolean;

  // reset all internal state (search + selection)
  reset: (opts?: { keepSelection?: boolean }) => void;
}
