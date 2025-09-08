import { Button } from "@/components/ui/button";
import { RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";
import type { PropertyComparisonHeaderProps } from "../../lib/propertyDetailType";
import { ViewToggle } from "../property-detail-forms/components/ViewToggle";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import ReportsButton from "./ReportsButton";

export function PropertyComparisonHeader({
  title = "Comparable Properties",
  showingText,
  onRefresh,
  refreshStatus = "idle",
  onPrev,
  onNext,
  isFirstPage,
  isLastPage,
  loading,
  page,
  totalPages,
  view,
  onViewChange,
  subjectId,
}: PropertyComparisonHeaderProps & {
  view: "grid" | "list";
  onViewChange: (view: "grid" | "list") => void;
}) {
  const isRefreshing = refreshStatus === "running";
  const isTablet = useMediaQuery('(max-width: 1023px)');
  const isMobile = useMediaQuery('(max-width: 767px)');

  return (
    <>
      <div className="flex justify-center w-full">
        {/* Refresh button */}
        {isMobile && (
          <div className="flex items-center gap-2 justify-between w-full py-2">
            <ReportsButton subjectId={subjectId} />

            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2 rounded-[8px] border-0 bg-[#E6F0FF] text-[#1179EC] shadow-none hover:bg-blue-50"
              onClick={onRefresh}
              disabled={isRefreshing}
              title={`Status: ${refreshStatus}`}
            >
              <RefreshCw
                className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
              />
              {isRefreshing ? "Refreshing…" : "Refresh Comps"}
            </Button>
          </div>
        )}
      </div>
      <div className="flex h-[50px] w-full items-center justify-between">
        {/* Left section */}
        <div className="flex items-center gap-2">
          {title ? (
            !isMobile ? (
              <h1 className="text-foreground text-lg font-semibold">{title}</h1>
            ) : (
              ""
            )
          ) : null}
          <span className="text-muted-foreground text-sm">{showingText}</span>
        </div>

        {/* Right section */}
        <div className="flex items-center gap-4">
          {/* Refresh button */}
          {!isMobile && (
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2 rounded-[8px] border-0 bg-[#E6F0FF] text-[#1179EC] shadow-none hover:bg-blue-50"
              onClick={onRefresh}
              disabled={isRefreshing}
              title={`Status: ${refreshStatus}`}
            >
              <RefreshCw
                className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
              />
              {isRefreshing ? "Refreshing…" : "Refresh Comps"}
            </Button>
          )}


          {/* Pagination */}
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground text-sm">
              Page {page}
              {typeof totalPages === "number" ? ` of ${totalPages}` : ""}
            </span>
            <div className="flex items-center gap-1">
              <Button
                variant="default"
                size="sm"
                className="h-8 w-8 rounded-full border-0 bg-[#1179EC] p-0 text-white shadow-none hover:bg-blue-700"
                onClick={onPrev}
                disabled={isFirstPage || loading}
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="default"
                size="sm"
                className="h-8 w-8 rounded-full border-0 bg-[#1179EC] p-0 text-white shadow-none hover:bg-blue-700"
                onClick={onNext}
                disabled={isLastPage || loading}
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              {/* View Toggle */}
              {!isTablet && !isMobile && (
                <ViewToggle value={view} onChange={onViewChange} />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
