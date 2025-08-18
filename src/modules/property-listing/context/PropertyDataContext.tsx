"use client";
import { createContext, type ReactNode, useMemo } from "react";
import { useGetPropertyCoreForEditQuery } from "@/redux/api/property/propertyApi";
import type { CorePropertyType } from "@/redux/api/property/propertyTypes";

export interface PropertyDataContextValue {
  propertyId: string;
  data: CorePropertyType | undefined;
  raw: unknown;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  error: unknown;
  refetch: () => void;
}

// eslint-disable-next-line react-refresh/only-export-components
export const PropertyDataContext = createContext<
  PropertyDataContextValue | undefined
>(undefined);

export function PropertyDataProvider({
  propertyId,
  children,
}: {
  propertyId: string;
  children: ReactNode;
}) {
  const query = useGetPropertyCoreForEditQuery(propertyId, {
    refetchOnMountOrArgChange: true,
  });
  const {
    data: responseData,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = query;

  const value: PropertyDataContextValue = useMemo(
    () => ({
      propertyId,
      data: (responseData as any)?.data as CorePropertyType | undefined,
      raw: responseData,
      isLoading,
      isFetching,
      isError,
      error,
      refetch: () => refetch(),
    }),
    [propertyId, responseData, isLoading, isFetching, isError, error, refetch],
  );

  return (
    <PropertyDataContext.Provider value={value}>
      {children}
    </PropertyDataContext.Provider>
  );
}
