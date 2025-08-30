import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BookmarkX, Heart } from "lucide-react";
import type { Template } from "./types";

export function TemplateCard({ template, onPreview, onToggleFavorite, onToggleBookmark }: {
  template: Template;
  onPreview: (id: string) => void;
  onToggleFavorite: (id: string, e: React.MouseEvent) => void;
  onToggleBookmark: (id: string, e: React.MouseEvent) => void;
}) {
  return (
    <div
      onClick={() => onPreview(template.id)}
      className="group relative border rounded-lg overflow-hidden hover:shadow-md transition-all cursor-pointer"
    >
      <div className="aspect-[4/3] bg-muted">
        <img src={template.thumbnail || "/placeholder.svg"} alt={template.title} className="w-full h-full object-cover" />
      </div>
      <div className="absolute top-2 right-2 flex gap-1">
        <Button
          variant="secondary"
          size="icon"
          className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => onToggleFavorite(template.id, e)}
        >
          <Heart className={`h-4 w-4 ${template.isFavorite ? "fill-red-500 text-red-500" : ""}`} />
        </Button>
        <Button
          variant="secondary"
          size="icon"
          className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => onToggleBookmark(template.id, e)}
        >
          <BookmarkX className={`h-4 w-4 ${template.isBookmarked ? "fill-blue-500 text-blue-500" : ""}`} />
        </Button>
      </div>
      <div className="absolute bottom-2 right-2">
        <Badge  className="text-xs bg-black text-white">
          1 of {template.pages} Pages
        </Badge>
      </div>
    </div>
  );
}

export function TemplateGrid({ templates, onPreview, onToggleFavorite, onToggleBookmark, isLoading = false }: {
  templates: Template[];
  onPreview: (id: string) => void;
  onToggleFavorite: (id: string, e: React.MouseEvent) => void;
  onToggleBookmark: (id: string, e: React.MouseEvent) => void;
  isLoading?: boolean;
}) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, idx) => (
          <div key={idx} className="relative border rounded-lg overflow-hidden">
            <Skeleton className="aspect-[4/3] w-full" />
            <div className="absolute top-2 right-2 flex gap-1">
              <Skeleton className="h-8 w-8 rounded" />
            </div>
            <div className="absolute bottom-2 right-2">
              <Skeleton className="h-5 w-24 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {templates.map((t) => (
        <TemplateCard
          key={t.id}
          template={t}
          onPreview={onPreview}
          onToggleFavorite={onToggleFavorite}
          onToggleBookmark={onToggleBookmark}
        />
      ))}
    </div>
  );
}

