import { Button } from "@/components/ui/button"
import { RefreshCw, ChevronLeft, ChevronRight } from "lucide-react"
import type { PropertyComparisonHeaderProps } from "../../libs/type"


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
}: PropertyComparisonHeaderProps) {
    const isRefreshing = refreshStatus === "running"

    return (
        <div className="w-full h-[50px] flex items-center justify-between px-6">
            {/* Left section */}
            <div className="flex items-center gap-2">
                {title ? <h1 className="text-lg font-semibold text-foreground">{title}</h1> : null}
                <span className="text-sm text-muted-foreground">{showingText}</span>
            </div>

            {/* Right section */}
            <div className="flex items-center gap-4">
                {/* Refresh button */}
                <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2 text-[#1179EC] bg-[#E6F0FF] hover:bg-blue-50 border-0 shadow-none rounded-[8px]"
                    onClick={onRefresh}
                    disabled={isRefreshing}
                    title={`Status: ${refreshStatus}`}
                >
                    <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
                    {isRefreshing ? "Refreshing…" : "Refresh Comps"}
                </Button>

                {/* Pagination */}
                <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">
                        Page {page}
                        {typeof totalPages === "number" ? ` of ${totalPages}` : ""}
                    </span>
                    <div className="flex items-center gap-1">
                        <Button
                            variant="default"
                            size="sm"
                            className="h-8 w-8 p-0 rounded-full bg-[#1179EC] text-white hover:bg-blue-700 border-0 shadow-none"
                            onClick={onPrev}
                            disabled={isFirstPage || loading}
                            aria-label="Previous page"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="default"
                            size="sm"
                            className="h-8 w-8 p-0 rounded-full bg-[#1179EC] text-white hover:bg-blue-700 border-0 shadow-none"
                            onClick={onNext}
                            disabled={isLastPage || loading}
                            aria-label="Next page"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
