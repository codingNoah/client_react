import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Download, Eye, FileText, MoreHorizontal, SeparatorHorizontalIcon as Separator, Star } from "lucide-react";
import type { PresentationItem } from "./presentationUtils";

export function PresentationRow({ item }: { item: PresentationItem }) {
  return (
    <div className="flex items-center gap-4 p-4 border border-border rounded-[0.5rem] hover:bg-muted/50 transition-colors group">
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
            <span className="h-5 w-px bg-border inline-block" />
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            <span>Created {item.created}</span>
            <span className="h-5 w-px bg-border inline-block" />
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            <span>Updated {item.updated}</span>
            <span className="h-5 w-px bg-border inline-block" />
          </div>
          <div className="flex items-center gap-1">
            <Eye className="h-4 w-4" />
            <span>{item.views} Views</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button variant="ghost" size="icon">
          <Eye className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon">
          <Download className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon">
          <Star className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

export function PresentationList({ items }: { items: PresentationItem[] }) {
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

