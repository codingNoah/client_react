import type { UserBaseApiResponse } from "@/redux/api/auth/userSlice";

// Public, UI-friendly types for the headless search engine

export type SearchSource = "network" | "directory";
export type UserId = string;

export type EngineStatus = "idle" | "searching" | "success" | "error";

export interface SearchQuery {
  name: string;
  expertise: string;
  location: string;
}

export interface EngineState {
  source: SearchSource;
  query: SearchQuery;
  debouncedQuery: SearchQuery;
  status: EngineStatus;
  users: UserBaseApiResponse[];
  error?: string | null;

  // selection state
  selected: UserBaseApiResponse[];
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
  setQuery: (q: Partial<SearchQuery> | string) => void;
  clearQuery: () => void;
  reload: () => void;

  // selection controls
  toggleSelect: (u: UserBaseApiResponse) => void;
  addUser: (u: UserBaseApiResponse) => void;
  removeUser: (id: UserId) => void;
  clearSelection: () => void;
  isSelected: (id: UserId) => boolean;
  selectionCount: number;

  // flags
  isLoading: boolean;

  // reset all internal state (search + selection)
  reset: (opts?: { keepSelection?: boolean }) => void;
}
