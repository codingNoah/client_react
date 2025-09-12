import React from "react";
import TabNavigation from "@/components/shared/TabNavigation";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { usePropertyData } from "../context/usePropertyData";
import { useGetCompsQuery, useGetRunsQuery, useGenerateCompsMutation, usePinCompMutation } from "@/redux/api/comps/compsApi";
import type { Comp as ApiComp, CompType, GenerateCompsRequest, SubjectProperty } from "@/redux/api/comps/compsTypes";
import type {
  ExtendedComp,
  PropertyComparisonHeaderProps,
  RefreshStatus,
  TabKey,
} from "../lib/propertyDetailType";
import { TABS } from "../lib/propertyDetailData";
import { PropertyComparisonHeader } from "./comps/CompHeader";
import { PropertyCard } from "./comps/PropertyCard";
import { SubjectPropertyCard } from "./comps/SubjectPropertyCard";
import PropertyRow from "./comps/PropertyRow";
import CompTableHeader from "./comps/CompTableHeader";
import SubjectPropertyRow from "./comps/SubjectPropertyRow";
import AvgStats from "./comps/AvgStats";
import MobileTabDropdown from "./comps/MobileTabDropdown";
import ReportsButton from "./comps/ReportsButton";
import { Skeleton } from "@/components/ui/skeleton";
import { getSubjectPropertyCoordinates, fixPropertyDataFields } from "../lib/subjectPropertyCoordinates";

// Helper functions to map between API types and component types
const mapApiCompToExtendedComp = (apiComp: ApiComp, activeTab: TabKey): ExtendedComp => {
  // Convert lot square feet to acres for display
  // const lotSizeInAcres = apiComp.lotSquareFeet ? (apiComp.lotSquareFeet / 43560).toFixed(2) : "0.30";

  // Map listing status to display format
  const getDisplayStatus = (status: string): "Active" | "Pending" | "Sold" => {
    switch (status) {
      case "for_sale": return "Active";
      case "sold": return "Sold";
      case "pending": return "Pending";
      case "withdrawn":
      case "expired":
      case "off_market":
      default: return "Active";
    }
  };

  return {
    price: `$${apiComp.price?.toLocaleString() || '0'}`, // Handle null price
    score: Math.round((apiComp.compScore || 0) * 100), // Handle null compScore
    address: `${apiComp.address}`.replace(/,\s*,/g, ',').replace(/,\s*$/, ''),
    beds: apiComp.bedrooms || 0, // Handle null bedrooms
    baths: apiComp.bathrooms || 0, // Handle null bathrooms
    sqft: apiComp.squareFeet || 0, // Handle null/undefined squareFeet
    lotSize: apiComp.lotSquareFeet?.toString(),
    yearBuilt: apiComp.yearBuilt || new Date().getFullYear(), // Handle null yearBuilt
    carSpaces: apiComp.propertyDetails?.garageType?.includes("2") ? 2 : 1, // Extract from garageType
    status: getDisplayStatus(apiComp.listingStatus),
    averagePrice: {
      amount: `$${apiComp.price?.toLocaleString() || '0'}`,
      percentage: apiComp.pricePerSqFt ? Math.round(apiComp.pricePerSqFt) : 0,
      trend: "up",
    },
    averageSqft: {
      amount: `${apiComp.squareFeet || 0} sqft`, // Handle null/undefined squareFeet
      percentage: apiComp.pricePerSqFt ? Math.round(apiComp.pricePerSqFt) : 0,
      trend: "up",
    },
    averageAge: {
      amount: `${new Date().getFullYear() - (apiComp.yearBuilt || new Date().getFullYear())} years`,
      trend: "down",
    },
    distance: `${(apiComp.distanceFromSubject || 0).toFixed(1)} mi`, // Handle null distance
    imageS3Key: apiComp.displayImageS3Key || apiComp.imageS3Keys?.[0] || "",
    activeTab,
    source: apiComp.source,
    pinned: apiComp.pinned || false,
    latitude: apiComp.latitude,
    longitude: apiComp.longitude,
  };
};

const mapTabKeyToCompType = (tabKey: TabKey): CompType => {
  switch (tabKey) {
    case "SoldComps":
      return "sold";
    case "LongTermRental":
      return "long term rental";
    case "ShortTermRental":
      return "short term rental";
    case "CoLiving":
      return "mid term rental";
    case "AffordableHousing":
      return "affordable housing";
    default:
      return "sold";
  }
};

// Helper function to create subject property for API request
const createSubjectProperty = async (propertyData: any): Promise<SubjectProperty> => {
  // Debug: Log the actual property data structure
  console.log("Property data structure:", {
    street: propertyData.street,
    city: propertyData.city,
    state: propertyData.state,
    zipCode: propertyData.zipCode,
    propertyID: propertyData.propertyID,
  });

  // Get coordinates using the utility function
  const coordinates = await getSubjectPropertyCoordinates(propertyData);

  if (!coordinates) {
    throw new Error("Failed to get subject property coordinates");
  }

  // Fix the swapped data using helper function
  const correctedData = fixPropertyDataFields(propertyData);

  console.log("Corrected data for API:", correctedData);

  // Fix address formatting: Street, City, State ZipCode using corrected data
  const fullAddress = `${correctedData.street}, ${correctedData.city}, ${correctedData.state} ${correctedData.zipCode}`.replace(/,\s*,/g, ',').replace(/,\s*$/, '');

  const subjectProperty = {
    address: fullAddress,
    propertyId: propertyData.propertyID,
    City: correctedData.city,
    ZipCode: correctedData.zipCode,
    State: correctedData.state,
    Street: correctedData.street,
    Latitude: coordinates.latitude,
    Longitude: coordinates.longitude,
  };

  // Debug: Log the final subject property
  console.log("Final subject property:", subjectProperty);

  return subjectProperty;
};

/* =========================
   Loading Transition Components
========================= */
const LoadingGridTransition: React.FC = () => (
  <div className="flex h-full min-h-0 w-full gap-4 p-3">
    {/* Subject Property Card Skeleton */}
    <div className="flex w-[350px] flex-shrink-0 items-start justify-center p-2">
      <div className="w-full max-w-[320px]">
        <Skeleton className="h-[200px] w-full rounded-lg mb-3" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
    </div>

    {/* Comps Loading */}
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="flex max-w-full h-full gap-3 overflow-x-auto">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="w-[280px] flex-shrink-0">
            <Skeleton className="h-[180px] w-full rounded-lg mb-3" />
            <div className="space-y-2">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const LoadingListTransition: React.FC = () => (
  <div className="flex h-full min-h-0 w-full flex-col p-3 pt-0">
    {/* Content */}
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {/* Subject Property Row Skeleton */}
      <div className="mb-4">
        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
          <Skeleton className="h-16 w-16 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        </div>
      </div>

      {/* Avg Stats Skeleton */}
      <div className="mb-4">
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-gray-50 rounded-lg p-4">
              <Skeleton className="h-4 w-1/2 mb-2" />
              <Skeleton className="h-6 w-3/4" />
            </div>
          ))}
        </div>
      </div>

      {/* Comps Rows Skeleton */}
      <div className="overflow-y-auto max-h-[560px] border-t-3 border-gray-200 rounded-xl">
        <div className="space-y-2 rounded-xl border border-gray-200 overflow-hidden">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className={`flex items-center gap-4 p-4 ${i % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}>
              <Skeleton className="h-12 w-12 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-3 w-12" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

/* =========================
   Component
========================= */
const ITEMS_PER_PAGE_DEFAULT = 4;

const PropertyComps: React.FC = () => {
  // Get property data from context
  const { data: propertyData, propertyId, raw: rawResponse } = usePropertyData();

  // Debug: Log the raw response to see the actual structure
  React.useEffect(() => {
    if (rawResponse) {
      console.log("Raw API response:", rawResponse);
      console.log("Extracted property data:", propertyData);
    }
  }, [rawResponse, propertyData]);

  /* ---------- Top-level state (single source of truth) ---------- */
  const [activeTab, setActiveTab] = React.useState<TabKey>("SoldComps");
  const [currentPage, setCurrentPage] = React.useState<number>(1);
  const [itemsPerPage] = React.useState<number>(ITEMS_PER_PAGE_DEFAULT);
  const [view, setView] = React.useState<"grid" | "list">("grid");
  // RTK Query handles cache invalidation automatically

  // Optimistic UI state for pin toggles
  const [optimisticPins, setOptimisticPins] = React.useState<Record<string, boolean>>({});

  // Loading state for tab switches
  const [isTabLoading, setIsTabLoading] = React.useState<boolean>(false);

  // Media queries for responsive design
  const isTablet = useMediaQuery('(max-width: 1023px)');
  const isMobile = useMediaQuery('(max-width: 768px)');

  // RTK Query hooks for API calls
  const compType = mapTabKeyToCompType(activeTab);
  const offset = (currentPage - 1) * itemsPerPage;

  const {
    data: compsData,
    isLoading: compsLoading,
    isFetching: compsFetching,
    isError: compsError,
    error: compsErrorData,
  } = useGetCompsQuery(
    {
      property_id: propertyId,
      comp_type: compType,
      limit: itemsPerPage,
      offset,
    },
    {
      skip: !propertyId, // Skip if no propertyId
      // Force fresh data when switching tabs or after refresh
      refetchOnMountOrArgChange: true,
    }
  );

  const {
    data: runsData,
    isLoading: runsLoading,
  } = useGetRunsQuery(
    {
      property_id: propertyId,
      comp_type: compType,
      limit: 1, // Get latest run
    },
    {
      skip: !propertyId,
    }
  );

  // Keep the old mutation for backward compatibility, but we'll use generateComps instead
  // const [triggerCompsRun, { isLoading: isTriggeringRun }] = useTriggerCompsRunMutation();
  const [generateComps, { isLoading: isGeneratingComps }] = useGenerateCompsMutation();
  const [pinComp] = usePinCompMutation();

  // Manage tab loading state
  React.useEffect(() => {
    if (compsFetching) {
      // Starting to fetch new data for a tab
      setIsTabLoading(true);
    } else if (compsData || compsError) {
      // Data loaded or error occurred
      setIsTabLoading(false);
    }
  }, [compsFetching, compsData, compsError, activeTab, compType]);

  // Create subject property from property data
  const subjectProperty: ExtendedComp | null = React.useMemo(() => {
    if (!propertyData) return null;

    // Debug: Log the property data for UI display
    console.log("Property data for UI:", {
      street: propertyData.street,
      city: propertyData.city,
      state: propertyData.state,
      zipCode: propertyData.zipCode,
    });

    // Fix the swapped data using helper function
    const correctedData = fixPropertyDataFields(propertyData);

    console.log("Corrected property data:", correctedData);

    // Convert lot size from sqft to acres if available
    const lotSizeInAcres = propertyData.lotSize ? (propertyData.lotSize / 43560).toFixed(2) : "0.30";

    // Calculate property age
    const currentYear = new Date().getFullYear();
    const yearBuilt = parseInt(propertyData.yearBuilt || "0");
    const propertyAge = yearBuilt > 0 ? currentYear - yearBuilt : 20;

    // Fix address formatting: Street, City, State ZipCode using corrected data
    const formattedAddress = `${correctedData.street}, ${correctedData.city}, ${correctedData.state} ${correctedData.zipCode}`.replace(/,\s*,/g, ',').replace(/,\s*$/, '');

    console.log("Formatted address for UI:", formattedAddress);

    return {
      price: `$${(propertyData.propertySize || 0).toLocaleString()}`, // Using propertySize as placeholder for price
      score: 90,
      address: formattedAddress,
      beds: parseInt(propertyData.bedrooms || "0"),
      baths: parseFloat(propertyData.bathrooms || "0"),
      sqft: propertyData.propertySize || 0,
      lotSize: lotSizeInAcres,
      yearBuilt: yearBuilt,
      carSpaces: 2,
      status: "Active",
      averagePrice: {
        amount: `$${(propertyData.propertySize || 0).toLocaleString()}`,
        percentage: 0,
        trend: "up",
      },
      averageSqft: {
        amount: `${propertyData.propertySize || 0} sqft`,
        percentage: 0,
        trend: "up",
      },
      averageAge: {
        amount: `${propertyAge} years`,
        trend: "down",
      },
      distance: "Subject",
      imageUrl: "https://images.unsplash.com/photo-1505843513577-22bb7d21e455?q=80&w=1600&auto=format&fit=crop",
      activeTab,
      source: "zillow",
      pinned: false, // Subject property is never pinned
    };
  }, [propertyData, activeTab]);

  // Convert API comps to ExtendedComp format with optimistic pin state
  const comps: ExtendedComp[] = React.useMemo(() => {
    // Don't show previous tab's data while loading new tab
    if (isTabLoading) return [];

    if (!compsData?.comps) return [];
    return compsData.comps.map(apiComp => {
      const extendedComp = mapApiCompToExtendedComp(apiComp, activeTab);
      // Apply optimistic pin state if it exists
      const compKey = `${apiComp.address}-${apiComp.propertyId}`;
      if (optimisticPins.hasOwnProperty(compKey)) {
        extendedComp.pinned = optimisticPins[compKey];
      }
      return extendedComp;
    });
  }, [compsData, activeTab, optimisticPins, isTabLoading]);

  const totalCount = isTabLoading ? 0 : (compsData?.total || 0);
  const loading = compsLoading || runsLoading || isTabLoading;
  const error = compsError ? (compsErrorData as any)?.message || "Failed to load comps" : null;

  // Get refresh status from latest run
  const refreshStatus: RefreshStatus = React.useMemo(() => {
    if (!runsData?.runs?.[0]) return "idle";
    return runsData.runs[0].status as RefreshStatus;
  }, [runsData]);

  /* ---------- Derived UI helpers ---------- */
  const startIndex = (currentPage - 1) * itemsPerPage + 1;
  const endIndex = Math.min(currentPage * itemsPerPage, totalCount);
  const isFirstPage = currentPage <= 1;
  const isLastPage = endIndex >= totalCount;
  const totalPages = Math.ceil(totalCount / itemsPerPage);

  /* ---------- Event handlers ---------- */
  const handleTabChange = (tab: TabKey) => {
    if (tab === activeTab) return;

    // Immediately set loading state and clear previous data
    setIsTabLoading(true);
    setActiveTab(tab);
    setCurrentPage(1); // Reset to first page when changing tabs
    // Clear optimistic pins when switching tabs
    setOptimisticPins({});
    // RTK Query will automatically refetch when tab changes due to dependency change
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1) return;
    setCurrentPage(nextPage);
  };

  const handleViewChange = (newView: "grid" | "list") => {
    setView(newView);
  };

  const handleRefreshComps = async () => {
    if (!propertyData) {
      console.error("No property data available for refresh");
      return;
    }

    // Clear optimistic pins when refreshing
    setOptimisticPins({});

    try {
      // Create the subject property with geocoded coordinates
      const subjectProperty = await createSubjectProperty(propertyData);

      // Create the generate comps request
      const generateRequest: GenerateCompsRequest = {
        userId: propertyData.userID, // Using the property owner's user ID
        subject: subjectProperty,
        options: {
          compType: compType,
          sources: ["zillow", "realtor", "redfin", "padsplit", "affordable housing", "airbnb"], // Default sources
          radiusKm: 5, // Default radius (5km)
          maxResultsPerSource: 20, // Default max results per source
        },
      };

      const result = await generateComps(generateRequest).unwrap();
      console.log("Comps generation started with runId:", result.runId);
      console.log("Subject property coordinates:", { lat: subjectProperty.Latitude, lng: subjectProperty.Longitude });
      // RTK Query will automatically invalidate cache and refetch data
    } catch (error: any) {
      console.error("Failed to generate comps:", error);

      // Handle specific error cases
      if (error?.status === 402) {
        console.error("Insufficient credits for comps generation");
      } else if (error?.status === 409) {
        console.error("Duplicate request - comps generation already in progress");
      } else if (error?.status === 422) {
        console.error("Validation error:", error.data);
      } else if (error?.status === 500) {
        console.error("Server error during comps generation");
      }
    }
  };

  const handlePinToggle = async (comp: ExtendedComp) => {
    if (!propertyId) {
      console.error("No property ID available for pin toggle");
      return;
    }

    const compKey = `${comp.address}-${propertyId}`;
    const originalPinnedState = comp.pinned;
    const newPinnedState = !originalPinnedState;

    console.log("Attempting to toggle pin for comp:", {
      property_id: propertyId,
      comp_type: compType,
      address: comp.address,
      current_pinned: originalPinnedState,
      new_pinned: newPinnedState,
    });

    // Optimistic UI update - immediately update the optimistic state
    setOptimisticPins(prev => ({
      ...prev,
      [compKey]: newPinnedState
    }));

    try {
      const result = await pinComp({
        property_id: propertyId,
        comp_type: compType,
        address: comp.address,
        pinned: newPinnedState,
      }).unwrap();

      console.log(`Comp ${originalPinnedState ? 'unpinned' : 'pinned'} successfully`, result);

      // Keep the optimistic state - don't clear it since we're not invalidating cache
      // The optimistic state will persist until the user refreshes or switches tabs
    } catch (error: any) {
      console.error("Failed to toggle pin status:", error);

      // Revert the optimistic update on failure
      setOptimisticPins(prev => {
        const newState = { ...prev };
        delete newState[compKey];
        return newState;
      });

      // Handle specific error cases
      if (error?.status === 0) {
        console.error("Network error - possible CORS issue");
      } else if (error?.status === 404) {
        console.error("Pin endpoint not found");
      } else if (error?.status === 405) {
        console.error("Method not allowed - check if backend supports the HTTP method");
      } else if (error?.status === 500) {
        console.error("Server error during pin toggle");
      }
    }
  };

  // Header/Controls (Refresh + Pagination + "Showing" text) props
  const headerProps: PropertyComparisonHeaderProps & {
    view: "grid" | "list";
    onViewChange: (view: "grid" | "list") => void;
  } = {
    activeTab,
    onRefresh: handleRefreshComps,
    refreshStatus: refreshStatus,
    page: currentPage,
    totalCount,
    itemsPerPage,
    isFirstPage,
    isLastPage,
    loading: loading || isGeneratingComps,
    onPrev: () => handlePageChange(currentPage - 1),
    onNext: () => handlePageChange(currentPage + 1),
    showingText:
      totalCount > 0
        ? `Showing ${startIndex}–${endIndex} of ${totalCount}`
        : "No comps",
    totalPages,
    view,
    onViewChange: handleViewChange,
    subjectId: propertyId,
  };

  /* ---------- Render ---------- */
  const renderGridView = () => {
    // Show loading transition for tab switches
    if (isTabLoading) {
      return <LoadingGridTransition />;
    }

    return (
      <div className="flex h-full min-h-0 w-full gap-4 p-3">
        {/* Subject Property Card */}
        <div className="flex w-[350px] flex-shrink-0 items-start justify-center p-2">
          {subjectProperty ? (
            <SubjectPropertyCard {...subjectProperty} comps={comps} />
          ) : (
            <div className="text-muted-foreground text-sm">Loading subject…</div>
          )}
        </div>

        {/* Comps column */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {/* Header: Refresh + showing text + pagination */}
          <PropertyComparisonHeader {...headerProps} />

          {/* Comps list */}
          <div className="min-h-0 flex-1 overflow-y-auto pl-2">
            {loading ? (
              <div className="text-muted-foreground flex h-full w-full items-center justify-center text-sm">
                Loading comps…
              </div>
            ) : error ? (
              <div className="flex h-full w-full items-center justify-center text-sm text-red-600">
                {error}
              </div>
            ) : comps.length === 0 ? (
              <div className="text-muted-foreground flex h-full w-full items-center justify-center text-sm">
                No comps
              </div>
            ) : (
              <div className="flex max-w-full h-full gap-3 overflow-x-auto">
                {comps.map((c, idx) => (
                  <PropertyCard key={`${c.address}-${idx}`} {...c} onPinToggle={() => handlePinToggle(c)} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderListView = () => {
    // Show loading transition for tab switches
    if (isTabLoading) {
      return <LoadingListTransition />;
    }

    return (
      <div className="flex h-full min-h-0 w-full flex-col p-3 pt-0">
        {/* Header: Refresh + showing text + pagination + view toggle */}
        <PropertyComparisonHeader {...headerProps} />
        {!isTablet && <CompTableHeader />}
        {/* Content */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {loading ? (
            <div className="text-muted-foreground flex h-full min-h-500 w-full items-center justify-center text-sm">
              Loading comps…
            </div>
          ) : error ? (
            <div className="flex h-full w-full items-center justify-center text-sm text-red-600">
              {error}
            </div>
          ) : comps.length === 0 ? (
            <div className="text-muted-foreground flex h-full w-full items-center justify-center text-sm">
              No comps
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
              {/* Subject Property Row */}
              {subjectProperty && (
                <div>
                  <SubjectPropertyRow property={subjectProperty} />
                </div>
              )}
              {/* Zip Code Stats */}
              <AvgStats />
              {/* Comps Rows */}
              <div className="overflow-y-auto max-h-[560px] border-t-3 border-gray-200 rounded-xl">
                <div className="space-y-2 rounded-xl border border-gray-200 overflow-hidden">
                  {comps.map((c, idx) => (
                    <PropertyRow
                      key={`${c.address}-${idx}`}
                      property={c}
                      rank={idx}
                      onPinToggle={() => handlePinToggle(c)}
                      backgroundColor={{
                        light: idx % 2 === 0 ? 'bg-gray-50' : 'bg-white',
                        dark: idx % 2 === 0 ? 'bg-gray-800' : 'bg-gray-900'
                      }}
                      borderColor={{
                        light: idx % 2 === 0 ? 'border-gray-200' : 'border-gray-300',
                        dark: idx % 2 === 0 ? 'border-gray-700' : 'border-gray-600'
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const mainContent = view === "grid" && !isTablet ? renderGridView() : renderListView();

  const tabsForNav = React.useMemo(
    () =>
      TABS.map((t) => ({
        label: t.label,
        value: t.key,
        content: mainContent,
      })),
    [mainContent],
  );
  // Render appropriate navigation based on screen size
  if (isMobile) {
    return (
      <div className="flex flex-col h-full w-full">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
          <MobileTabDropdown activeTab={activeTab} handleTabChange={handleTabChange} mainContent={mainContent} />
        </div>
        <div className="flex-1 overflow-hidden">
          {mainContent}
        </div>
      </div>
    );
  }

  return (
    <TabNavigation
      tabs={tabsForNav}
      value={activeTab}
      onChange={(val) => handleTabChange(val as TabKey)}
      className="flex h-full w-full flex-grow"
      actions={<ReportsButton subjectId={propertyId} />}
    />
  );
};

export default PropertyComps;
