/* eslint-disable react-refresh/only-export-components */
import React from "react";
import type { OpenBuyboxConfig } from "./types";

interface SheetState extends OpenBuyboxConfig {
  open: boolean;
}
interface SheetContextValue {
  state: SheetState | null;
  openBuybox: (c: OpenBuyboxConfig) => void;
  closeBuybox: () => void;
}

export const SheetContext = React.createContext<SheetContextValue | undefined>(
  undefined,
);

export const BuyboxSheetProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = React.useState<SheetState | null>(null);
  const openBuybox = React.useCallback(
    (config: OpenBuyboxConfig) => setState({ open: true, ...config }),
    [],
  );
  const closeBuybox = React.useCallback(
    () => setState((s) => (s ? { ...s, open: false } : s)),
    [],
  );
  return (
    <SheetContext.Provider value={{ state, openBuybox, closeBuybox }}>
      {children}
    </SheetContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useBuyboxSheet = () => {
  const ctx = React.useContext(SheetContext);
  if (!ctx)
    throw new Error("useBuyboxSheet must be used within BuyboxSheetProvider");
  return ctx;
};

export type { SheetContextValue };
