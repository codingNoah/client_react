/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useMemo,
  useCallback,
  useState,
  type ReactNode,
} from "react";

// 1. Type definition for the context
type ViewType = "list" | "grid";

interface PropertyViewContextType {
  view: ViewType;
  setView: (view: ViewType) => void;
}

// 2. Create the context
const PropertyViewContext = createContext<PropertyViewContextType | undefined>(
  undefined,
);

// 3. Provider component
export const PropertyViewProvider = ({ children }: { children: ReactNode }) => {
  const [view, setViewState] = useState<ViewType>("list");

  // Stable setter
  const setView = useCallback((newView: ViewType) => {
    setViewState(newView);
  }, []);

  // Memoize the context value
  const value = useMemo(() => ({ view, setView }), [view, setView]);

  return (
    <PropertyViewContext.Provider value={value}>
      {children}
    </PropertyViewContext.Provider>
  );
};

// 4. Custom hook to consume context
export const usePropertyViewContext = () => {
  const context = useContext(PropertyViewContext);
  if (!context) {
    throw new Error(
      "usePropertyViewContext must be used within a PropertyViewProvider",
    );
  }
  return context;
};
