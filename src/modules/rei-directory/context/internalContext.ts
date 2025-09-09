import { createContext } from "react";
import type { ReiDirectoryContextValue } from "./ReiDirectoryContext";

export const ReiDirectoryContext = createContext<
  ReiDirectoryContextValue | undefined
>(undefined);
