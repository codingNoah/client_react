import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, Download, Eye, FileText, MoreVertical, Share2, Trash } from "lucide-react";
import type { PresentationItem } from "./presentationUtils";
import { Separator } from "@radix-ui/react-separator";
import { useNavigate } from "react-router";


export function PresentationRow({ item }: { item: PresentationItem }) {
  const navigate = useNavigate();
  return (
    <div
      onClick={() => navigate(`/reports?propertyId=${encodeURIComponent(item.propertyId)}&presentationId=${encodeURIComponent(item.id)}`)}
      className="flex items-center gap-4 p-4 border border-border rounded-[0.5rem] hover:bg-muted/50 transition-colors group cursor-pointer"
    >
      <img
        src={item.thumbnail}
        alt={item.title}
        className="w-[8.4375rem] h-[4.375rem] object-cover rounded border"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-2">
          <h3 className="font-[600] text-muted-foreground truncate">{item.title}</h3>
          <Badge className="text-xs text-muted-foreground rounded-[0.625rem] bg-muted">
            {item.type}
          </Badge>
        </div>
        <div className="flex items-center gap-4 text-[0.75rem] text-muted-foreground">
          <div className="flex items-center gap-1">
            <FileText className="h-4 w-4" />
            <span>{item.pages} Pages</span>
          </div>
          <Separator orientation="vertical" className="h-4 m-0 p-0 w-[1px] bg-muted" />

          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            <span>Created {item.created}</span>
          </div>
          <Separator orientation="vertical" className="h-4 m-0 p-0 w-[1px] bg-muted" />

          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            <span>Updated {item.updated}</span>
          </div>
          <Separator orientation="vertical" className="h-4 m-0 p-0 w-[1px] bg-muted" />

          <div className="flex items-center gap-1">
            <Eye className="h-4 w-4" />
            <span>{item.views} Views</span>
          </div>
       

        </div>
      </div>
      <div className="flex text-card-foreground font-[400] items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="cursor-pointer   hover:text-primary  transition-all duration-200 hover:scale-110" title="Preview">
          <Eye className="h-6 w-6" />
        </span>
        <span className="cursor-pointer   hover:text-primary  transition-all duration-200 hover:scale-110" title="Share">
          <Share2 className="h-6 w-6" />
        </span>
        <span className="cursor-pointer   hover:text-primary  transition-all duration-200 hover:scale-110" title="Download">
          <Download className="h-6 w-6" />
        </span>
        <span className="cursor-pointer   hover:text-primary  transition-all duration-200 hover:scale-110" title="Preview">
          <Trash className="h-6 w-6" />
        </span>
        <span className="cursor-pointer  hover:text-primary  transition-all duration-200 hover:scale-110" title="More">
          <MoreVertical className="h-6 w-6" />
        </span>
      </div>
    </div>
  );
}

export function PresentationList({ items, isLoading = false }: { items: PresentationItem[]; isLoading?: boolean }) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(4)].map((_, idx) => (
          <div key={idx} className="flex items-center gap-4 p-4 border border-border rounded-[0.5rem]">
            <Skeleton className="w-[8.4375rem] h-[4.375rem] rounded" />
            <div className="flex-1 min-w-0 space-y-3">
              <Skeleton className="h-4 w-1/3" />
              <div className="flex items-center gap-4">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-20" />
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Skeleton className="h-6 w-6" />
              <Skeleton className="h-6 w-6" />
              <Skeleton className="h-6 w-6" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No items.</p>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      {items.map((p) => (
        <PresentationRow key={p.id} item={p} />
      ))}
    </div>
  );
}

