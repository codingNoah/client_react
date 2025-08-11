/* eslint-disable react-refresh/only-export-components */
import React, {
  createContext,
  useReducer,
  useContext,
  useMemo,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";

// ================================================================================================
// 1. TYPE DEFINITIONS
// ================================================================================================

/** A generic type for filters that have a min and max value. */
export type RangeFilter = {
  min: number | null;
  max: number | null;
};

/** The specific types of deals allowed. */
export type DealType = "any" | "cash" | "creative";

/** The complete shape of our filter state. */
export type FilterState = {
  price: RangeFilter;
  squareFeet: RangeFilter;
  lotSize: RangeFilter;
  yearBuilt: RangeFilter;
  dealType: DealType;
};

/** The names of all available filters, used for generic actions. */
export type FilterName = keyof FilterState;

/**
 * A discriminated union for all possible reducer actions.
 * This provides strong typing and autocompletion in the reducer.
 */
type Action =
  | {
      type: "SET_FILTER";
      payload: { filterName: FilterName; value: FilterState[FilterName] };
    }
  | { type: "RESET_FILTER"; payload: { filterName: FilterName } }
  | { type: "RESET_ALL_FILTERS" }
  | { type: "HYDRATE_FROM_URL"; payload: Partial<FilterState> };

/** The shape of the context value provided to consumers. */
type FilterContextType = {
  state: FilterState;
  dispatch: React.Dispatch<Action>;
};

// ================================================================================================
// 2. INITIAL STATE & REDUCER
// ================================================================================================

/**
 * The default, "empty" state for the filters.
 * This is used for initialization and for resetting.
 */
export const initialFilterState: FilterState = {
  price: { min: null, max: null },
  squareFeet: { min: null, max: null },
  lotSize: { min: null, max: null },
  yearBuilt: { min: null, max: null },
  dealType: "any",
};

/**
 * The reducer function that handles all state transitions.
 * It's a pure function: given a state and an action, it returns a new state.
 */
const filterReducer = (state: FilterState, action: Action): FilterState => {
  switch (action.type) {
    case "SET_FILTER":
      return {
        ...state,
        [action.payload.filterName]: action.payload.value,
      };

    case "RESET_FILTER":
      return {
        ...state,
        [action.payload.filterName]:
          initialFilterState[action.payload.filterName],
      };

    case "RESET_ALL_FILTERS":
      return initialFilterState;

    case "HYDRATE_FROM_URL":
      return { ...state, ...action.payload };

    default:
      // This will cause a TypeScript error if you have an unhandled action type.
      return state;
  }
};

// ================================================================================================
// 3. CONTEXT & PROVIDER COMPONENT
// ================================================================================================

/** Create the context with a null default value. */
const FilterContext = createContext<FilterContextType | null>(null);

/**
 * The main provider component.
 * It wraps your application or the relevant part of it.
 * It manages the state and handles side effects like URL synchronization.
 */
export const FilterProvider = ({ children }: { children: ReactNode }) => {
  // Logic to hydrate state from URL on initial load.
  // This runs only once, preventing re-runs on re-renders.
  const [hydratedState] = useState(() => {
    if (typeof window === "undefined") {
      // Prevent crash during Server-Side Rendering (SSR)
      return {};
    }

    const params = new URLSearchParams(window.location.search);
    const stateFromUrl: Partial<FilterState> = {};

    const getNum = (param: string) =>
      params.has(param) ? parseInt(params.get(param)!, 10) : null;

    stateFromUrl.price = { min: getNum("price_min"), max: getNum("price_max") };
    stateFromUrl.squareFeet = { min: getNum("sf_min"), max: getNum("sf_max") };
    stateFromUrl.lotSize = { min: getNum("lot_min"), max: getNum("lot_max") };
    stateFromUrl.yearBuilt = { min: getNum("yr_min"), max: getNum("yr_max") };

    if (params.has("deal")) {
      stateFromUrl.dealType = params.get("deal") as DealType;
    }

    return stateFromUrl;
  });

  const [state, dispatch] = useReducer(filterReducer, {
    ...initialFilterState,
    ...hydratedState,
  });

  // Side effect to update the URL whenever the state changes.
  useEffect(() => {
    const params = new URLSearchParams();

    // Add params only if they differ from the initial state
    if (state.price.min) params.set("price_min", String(state.price.min));
    if (state.price.max) params.set("price_max", String(state.price.max));
    if (state.squareFeet.min)
      params.set("sf_min", String(state.squareFeet.min));
    if (state.squareFeet.max)
      params.set("sf_max", String(state.squareFeet.max));
    if (state.lotSize.min) params.set("lot_min", String(state.lotSize.min));
    if (state.lotSize.max) params.set("lot_max", String(state.lotSize.max));
    if (state.yearBuilt.min) params.set("yr_min", String(state.yearBuilt.min));
    if (state.yearBuilt.max) params.set("yr_max", String(state.yearBuilt.max));
    if (state.dealType !== "any") params.set("deal", state.dealType);

    // Use pushState to update the URL without a page reload.
    // This allows the user to use the browser's back/forward buttons.
    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.pushState({ path: newUrl }, "", newUrl);
  }, [state]);

  // Memoize the context value to prevent unnecessary re-renders of consumers
  // that don't depend on the parts of the state that changed.
  const value = useMemo(() => ({ state, dispatch }), [state]);

  return (
    <FilterContext.Provider value={value}>{children}</FilterContext.Provider>
  );
};

// ================================================================================================
// 4. CUSTOM HOOKS (THE "SELECTORS")
// ================================================================================================

/** A helper hook to safely consume the context. */
const useFilterContext = () => {
  const context = useContext(FilterContext);
  if (!context) {
    throw new Error("useFilterContext must be used within a FilterProvider");
  }
  return context;
};

// --- Hooks for individual filter components ---

export const usePriceFilter = () => {
  const { state, dispatch } = useFilterContext();
  const setPrice = useCallback(
    (value: RangeFilter) => {
      dispatch({ type: "SET_FILTER", payload: { filterName: "price", value } });
    },
    [dispatch],
  );
  return { price: state.price, setPrice };
};

export const useSquareFeetFilter = () => {
  const { state, dispatch } = useFilterContext();
  const setSquareFeet = useCallback(
    (value: RangeFilter) => {
      dispatch({
        type: "SET_FILTER",
        payload: { filterName: "squareFeet", value },
      });
    },
    [dispatch],
  );
  return { squareFeet: state.squareFeet, setSquareFeet };
};

export const useLotSizeFilter = () => {
  const { state, dispatch } = useFilterContext();
  const setLotSize = useCallback(
    (value: RangeFilter) => {
      dispatch({
        type: "SET_FILTER",
        payload: { filterName: "lotSize", value },
      });
    },
    [dispatch],
  );
  return { lotSize: state.lotSize, setLotSize };
};

export const useYearBuiltFilter = () => {
  const { state, dispatch } = useFilterContext();
  const setYearBuilt = useCallback(
    (value: RangeFilter) => {
      dispatch({
        type: "SET_FILTER",
        payload: { filterName: "yearBuilt", value },
      });
    },
    [dispatch],
  );
  return { yearBuilt: state.yearBuilt, setYearBuilt };
};

export const useDealTypeFilter = () => {
  const { state, dispatch } = useFilterContext();
  const setDealType = useCallback(
    (value: DealType) => {
      dispatch({
        type: "SET_FILTER",
        payload: { filterName: "dealType", value },
      });
    },
    [dispatch],
  );
  return { dealType: state.dealType, setDealType };
};

// --- Hooks for managing and displaying filter state ---

/** A descriptive summary of a single active filter. */
export type ActiveFilterSummary = {
  key: FilterName;
  label: string; // e.g., "Price"
  value: string; // e.g., "$100,000 - $500,000"
};

/**
 * A hook for the top navigation or summary components.
 * It provides a memoized list of active filters and functions to reset them.
 */
export const useActiveFilters = () => {
  const { state, dispatch } = useFilterContext();

  const activeFilters = useMemo<ActiveFilterSummary[]>(() => {
    const filters: ActiveFilterSummary[] = [];
    const { price, squareFeet, lotSize, yearBuilt, dealType } = state;

    if (price.min || price.max) {
      const min = price.min?.toLocaleString() ?? "No Min";
      const max = price.max?.toLocaleString() ?? "No Max";
      filters.push({
        key: "price",
        label: "Price",
        value: `$${min} - $${max}`,
      });
    }
    if (squareFeet.min || squareFeet.max) {
      const min = squareFeet.min?.toLocaleString() ?? "No Min";
      const max = squareFeet.max?.toLocaleString() ?? "No Max";
      filters.push({
        key: "squareFeet",
        label: "Sq. Ft.",
        value: `${min} - ${max}`,
      });
    }
    if (lotSize.min || lotSize.max) {
      const min = lotSize.min?.toLocaleString() ?? "No Min";
      const max = lotSize.max?.toLocaleString() ?? "No Max";
      filters.push({
        key: "lotSize",
        label: "Lot Size",
        value: `${min} - ${max}`,
      });
    }
    if (yearBuilt.min || yearBuilt.max) {
      const min = yearBuilt.min ?? "No Min";
      const max = yearBuilt.max ?? "No Max";
      filters.push({
        key: "yearBuilt",
        label: "Year Built",
        value: `${min} - ${max}`,
      });
    }
    if (dealType !== "any") {
      filters.push({
        key: "dealType",
        label: "Deal Type",
        value: dealType.charAt(0).toUpperCase() + dealType.slice(1),
      });
    }
    return filters;
  }, [state]);

  const resetFilter = useCallback(
    (filterName: FilterName) => {
      dispatch({ type: "RESET_FILTER", payload: { filterName } });
    },
    [dispatch],
  );

  const resetAllFilters = useCallback(() => {
    dispatch({ type: "RESET_ALL_FILTERS" });
  }, [dispatch]);

  return { activeFilters, resetFilter, resetAllFilters };
};
