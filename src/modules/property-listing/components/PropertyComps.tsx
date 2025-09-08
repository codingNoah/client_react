import React from "react";
import TabNavigation from "@/components/shared/TabNavigation";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import type {
  Comp,
  CompsResponse,
  ExtendedComp,
  Marker,
  PropertyComparisonHeaderProps,
  RefreshStatus,
  RefreshStatusResponse,
  SubjectTabData,
  TabKey,
} from "../lib/propertyDetailType";
import { TABS, MOCK_COMPS } from "../lib/propertyDetailData";
import { PropertyComparisonHeader } from "./comps/CompHeader";
import { PropertyCard } from "./comps/PropertyCard";
import { SubjectPropertyCard } from "./comps/SubjectPropertyCard";
import PropertyRow from "./comps/PropertyRow";
import CompTableHeader from "./comps/CompTableHeader";
import SubjectPropertyRow from "./comps/SubjectPropertyRow";
import AvgStats from "./comps/AvgStats";
import MobileTabDropdown from "./comps/MobileTabDropdown";
import ReportsButton from "./comps/ReportsButton";

const api = {
  fetchSubjectBase: async (
    subjectId: string,
    _signal?: AbortSignal,
  ): Promise<ExtendedComp> => {
    // TODO: replace with real call; return a full subject property payload similar to comps
    await new Promise((r) => setTimeout(r, 200));
    return {
      price: "$525,000",
      score: 90,
      address: `123 Main St, Springfield`,
      beds: 4,
      baths: 3,
      sqft: 2400,
      lotSize: "0.30",
      yearBuilt: 2005,
      carSpaces: 2,
      status: "Active",
      averagePrice: {
        amount: "$510,000",
        percentage: 2.1,
        trend: "up",
      },
      averageSqft: {
        amount: "2350 sqft",
        percentage: 1.7,
        trend: "up",
      },
      averageAge: {
        amount: "20 years",
        trend: "down",
      },
      distance: "Subject",
      imageUrl:
        "https://images.unsplash.com/photo-1505843513577-22bb7d21e455?q=80&w=1600&auto=format&fit=crop",
      // activeTab will be set by caller based on current tab
      activeTab: "SoldComps",
      source: "zillow",
    } as ExtendedComp;
  },
  fetchSubjectTabData: async (
    _subjectId: string,
    tab: TabKey,
    _signal?: AbortSignal,
  ): Promise<SubjectTabData> => {
    // TODO: replace with real call
    await new Promise((r) => setTimeout(r, 250));
    return { tab, sampleMetric: Math.round(Math.random() * 100) };
  },
  fetchComps: async (
    _tab: TabKey,
    page: number,
    perPage: number,
    _signal?: AbortSignal,
  ): Promise<CompsResponse> => {
    // Use mock data with client-side pagination
    await new Promise((r) => setTimeout(r, 200));
    const total = MOCK_COMPS.length;
    const start = Math.max(0, (page - 1) * perPage);
    const end = Math.min(start + perPage, total);
    const items: Comp[] = MOCK_COMPS.slice(start, end);
    return { items, total };
  },
  triggerRefresh: async (tab: TabKey): Promise<{ jobId?: string }> => {
    // POST to start refresh on backend
    await new Promise((r) => setTimeout(r, 150));
    return { jobId: `${tab}-job` };
  },
  getRefreshStatus: async (_tab: TabKey): Promise<RefreshStatusResponse> => {
    // GET backend job status for the tab
    await new Promise((r) => setTimeout(r, 250));
    // Randomized for demo; replace with backend value
    const dice = Math.random();
    const status: RefreshStatus =
      dice < 0.65 ? "running" : dice < 0.85 ? "completed" : "failed";
    return { status, updatedAt: new Date().toISOString() };
  },
};

/* =========================
   Component
========================= */
const ITEMS_PER_PAGE_DEFAULT = 4;
const SUBJECT_ID = "subject-123"; // supply from store later

const PropertyComps: React.FC = () => {
  /* ---------- Top-level state (single source of truth) ---------- */
  const [activeTab, setActiveTab] = React.useState<TabKey>("SoldComps");
  const [currentPage, setCurrentPage] = React.useState<number>(1);
  const [itemsPerPage] = React.useState<number>(ITEMS_PER_PAGE_DEFAULT);
  const [view, setView] = React.useState<"grid" | "list">("grid");


  // Media queries for responsive design
  const isTablet = useMediaQuery('(max-width: 1023px)');
  const isMobile = useMediaQuery('(max-width: 768px)');

  const [subjectProperty, setSubjectProperty] =
    React.useState<ExtendedComp | null>(null);
  const [subjectTabData, setSubjectTabData] = React.useState<SubjectTabData>(
    {},
  );
  const [comps, setComps] = React.useState<ExtendedComp[]>([]);
  const [totalCount, setTotalCount] = React.useState<number>(0);
  const [markers, setMarkers] = React.useState<Marker[]>([]);

  const [loading, setLoading] = React.useState<boolean>(false);
  const [error, setError] = React.useState<string | null>(null);

  // per-tab background-refresh job status
  const [compStatuses, setCompStatuses] = React.useState<
    Record<TabKey, RefreshStatus>
  >({
    SoldComps: "idle",
    ShortTermRental: "idle",
    LongTermRental: "idle",
    CoLiving: "idle",
    AffordableHousing: "idle",
  });

  /* ---------- Derived UI helpers ---------- */
  const startIndex = (currentPage - 1) * itemsPerPage + 1;
  const endIndex = Math.min(currentPage * itemsPerPage, totalCount);
  const isFirstPage = currentPage <= 1;
  const isLastPage = endIndex >= totalCount;
  const totalPages = Math.ceil(totalCount / itemsPerPage);
  /* ---------- Fetch lifecycle management ---------- */
  const fetchAbortRef = React.useRef<AbortController | null>(null);
  const statusPollRef = React.useRef<number | null>(null);

  const setTabStatus = React.useCallback(
    (tab: TabKey, status: RefreshStatus) => {
      setCompStatuses((prev) => ({ ...prev, [tab]: status }));
    },
    [],
  );

  const clearStatusPolling = React.useCallback(() => {
    if (statusPollRef.current !== null) {
      clearInterval(statusPollRef.current);
      statusPollRef.current = null;
    }
  }, []);

  const pollRefreshStatus = React.useCallback(
    (tab: TabKey) => {
      clearStatusPolling();
      statusPollRef.current = window.setInterval(async () => {
        try {
          const res = await api.getRefreshStatus(tab);
          setTabStatus(tab, res.status);
          if (res.status === "completed" || res.status === "failed") {
            clearStatusPolling();
            if (res.status === "completed") {
              // Reload comps + markers (keep current page)
              void loadData(tab, currentPage);
            }
          }
        } catch (err) {
          // stop polling on errors too
          clearStatusPolling();
          setTabStatus(tab, "failed");
        }
      }, 2000);
    },
    [clearStatusPolling, currentPage, setTabStatus],
  );

  const loadData = React.useCallback(
    async (tab: TabKey, page: number) => {
      // cancel previous in-flight request
      if (fetchAbortRef.current) fetchAbortRef.current.abort();
      const controller = new AbortController();
      fetchAbortRef.current = controller;

      setLoading(true);
      setError(null);
      try {
        const [subjectRes, tabRes, compsRes] = await Promise.all([
          subjectProperty
            ? Promise.resolve(subjectProperty)
            : api.fetchSubjectBase(SUBJECT_ID, controller.signal),
          api.fetchSubjectTabData(SUBJECT_ID, tab, controller.signal),
          api.fetchComps(tab, page, itemsPerPage, controller.signal),
        ]);

        if (!subjectProperty)
          setSubjectProperty({ ...subjectRes, activeTab: tab });
        setSubjectTabData(tabRes);
        setComps(compsRes.items.map((comp) => ({ ...comp, activeTab: tab })));
        setTotalCount(compsRes.total);
        // MOCK_COMPS doesn't include geocoordinates; skip markers for now
        setMarkers([]);
      } catch (e: any) {
        if (e?.name !== "AbortError") {
          setError(e?.message || "Failed to load data.");
        }
      } finally {
        setLoading(false);
      }
    },
    [itemsPerPage, subjectProperty],
  );

  /* ---------- Effects ---------- */
  // Load when tab/page changes
  React.useEffect(() => {
    void loadData(activeTab, currentPage);
    // cleanup abort controller on dependency change/unmount
    return () => {
      if (fetchAbortRef.current) fetchAbortRef.current.abort();
    };
  }, [activeTab, currentPage, loadData]);

  // Cleanup polling on unmount
  React.useEffect(() => {
    return () => clearStatusPolling();
  }, [clearStatusPolling]);

  // No-op effect to reference variables that are currently prepared for future child components
  // to avoid unused variable lint errors while scaffolding.
  React.useEffect(() => {
    void subjectTabData;
    void comps;
    void markers;
    void error;
  }, [subjectTabData, comps, markers, error]);

  /* ---------- Event handlers (to pass to future child components) ---------- */
  const handleTabChange = (tab: TabKey) => {
    if (tab === activeTab) return;
    setActiveTab(tab);
    setCurrentPage(1);
    // View state is now preserved when switching tabs
    // Optional: preload/peek status from backend here if you expose an endpoint
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1) return;
    setCurrentPage(nextPage);
  };

  const handleViewChange = (newView: "grid" | "list") => {
    setView(newView);
  };

  const handleRefreshComps = async () => {
    try {
      setTabStatus(activeTab, "running"); // optimistic
      await api.triggerRefresh(activeTab);
      pollRefreshStatus(activeTab); // short-lived polling to observe backend job state
    } catch {
      setTabStatus(activeTab, "failed");
    }
  };

  // Header/Controls (Refresh + Pagination + "Showing" text) props
  const headerProps: PropertyComparisonHeaderProps & {
    view: "grid" | "list";
    onViewChange: (view: "grid" | "list") => void;
  } = {
    activeTab,
    onRefresh: handleRefreshComps,
    refreshStatus: compStatuses[activeTab] as RefreshStatus,
    page: currentPage,
    totalCount,
    itemsPerPage,
    isFirstPage,
    isLastPage,
    loading,
    onPrev: () => handlePageChange(currentPage - 1),
    onNext: () => handlePageChange(currentPage + 1),
    showingText:
      totalCount > 0
        ? `Showing ${startIndex}–${endIndex} of ${totalCount}`
        : "No comps",
    totalPages,
    view,
    onViewChange: handleViewChange,
    subjectId: SUBJECT_ID,
  };

  /* ---------- Render ---------- */
  const renderGridView = () => (
    <div className="flex h-full min-h-0 w-full gap-4 p-3">
      {/* Subject Property Card */}
      <div className="flex w-[350px] flex-shrink-0 items-start justify-center p-2">
        {subjectProperty ? (
          <SubjectPropertyCard {...subjectProperty} />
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
                <PropertyCard key={`${c.address}-${idx}`} {...c} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderListView = () => (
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
      actions={<ReportsButton subjectId={SUBJECT_ID} />}
    />
  );
};

export default PropertyComps;
