/* eslint-disable react-refresh/only-export-components */
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  useGetPropertyDealStructureQuery,
  useUpdatePropertyDealStructureMutation,
} from "@/redux/api/property/propertyApi";
import { type TDealStructure } from "../lib/dealStructureType";
import { useApiMutation } from "@/hooks/useApiMutation";
import { appToast } from "@/lib/appToast";

interface PropertyDealStructureContextValue {
  dealStructure: TDealStructure | null;
  recordId?: string; // backend record id if provided
  loading: boolean; // initial load (skeleton)
  fetching: boolean; // any in-flight network activity
  activated: boolean; // fetch has been triggered
  error?: string;
  startFetching: () => void; // trigger initial fetch (lazy)
  refetch: () => void;
  update: (data: TDealStructure) => Promise<void>;
  updating: boolean;
}

const PropertyDealStructureContext =
  createContext<PropertyDealStructureContextValue | null>(null);

interface ProviderProps {
  propertyId: string | undefined | null;
  children: React.ReactNode;
}

export const PropertyDealStructureProvider: React.FC<ProviderProps> = ({
  propertyId,
  children,
}) => {
  const [activated, setActivated] = useState(false);

  // Trigger query only after activation and when propertyId is present
  const queryState = useGetPropertyDealStructureQuery(propertyId || "", {
    skip: !activated || !propertyId,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });

  const {
    data,
    isFetching,
    isLoading,
    isError,
    error,
    refetch: rtkRefetch,
  } = queryState;

  const backendRecord = (data as any)?.data; // assuming shape { data: { id, dealStructure } }
  const apiDealStructure = useMemo<TDealStructure | null>(() => {
    return backendRecord?.dealStructure
      ? { ...backendRecord.dealStructure }
      : null;
  }, [backendRecord?.dealStructure]);

  const [localDealStructure, setLocalDealStructure] =
    useState<TDealStructure | null>(apiDealStructure);

  // Keep local state in sync when a fresh API payload arrives (avoid overwriting optimistic updates mid-flight)
  useEffect(() => {
    if (apiDealStructure) setLocalDealStructure(apiDealStructure);
  }, [apiDealStructure]);

  const [updateMutation] = useUpdatePropertyDealStructureMutation();
  const [executeUpdate, { isLoading: updating }] = useApiMutation(
    updateMutation,
    {
      onSuccess: () => appToast.success("Deal structure updated successfully"),
      onApiError: (resp) => {
        if (resp) {
          appToast.error("", {
            description: resp.message || "Please try again later.",
          });
        }
      },
    },
  );

  const startFetching = useCallback(() => {
    if (!activated) setActivated(true);
  }, [activated]);

  const update = useCallback(
    async (data: TDealStructure) => {
      if (!propertyId) return;
      // Optimistic update (shallow) before API call
      setLocalDealStructure(data);
      await executeUpdate({ id: propertyId, data: { dealStructure: data } });
    },
    [executeUpdate, propertyId],
  );

  const value: PropertyDealStructureContextValue = useMemo(
    () => ({
      dealStructure: localDealStructure,
      recordId: backendRecord?.id || propertyId || undefined,
      loading: activated && !localDealStructure && isLoading,
      fetching: activated ? isFetching : false,
      activated,
      error: isError
        ? (error as any)?.message || "Failed to load deal structure"
        : undefined,
      startFetching,
      refetch: () => rtkRefetch(),
      update,
      updating,
    }),
    [
      localDealStructure,
      backendRecord?.id,
      propertyId,
      activated,
      isLoading,
      isFetching,
      isError,
      error,
      startFetching,
      rtkRefetch,
      update,
      updating,
    ],
  );

  return (
    <PropertyDealStructureContext.Provider value={value}>
      {children}
    </PropertyDealStructureContext.Provider>
  );
};

export function usePropertyDealStructureContext() {
  const ctx = useContext(PropertyDealStructureContext);
  if (!ctx)
    throw new Error(
      "usePropertyDealStructureContext must be used within PropertyDealStructureProvider",
    );
  return ctx;
}

export default PropertyDealStructureContext;
