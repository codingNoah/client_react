import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, Bookmark } from "lucide-react";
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
          <Star className={`h-4 w-4 ${template.isFavorite ? "fill-yellow-400 text-yellow-400" : ""}`} />
        </Button>
        <Button
          variant="secondary"
          size="icon"
          className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => onToggleBookmark(template.id, e)}
        >
          <Bookmark className={`h-4 w-4 ${template.isBookmarked ? "fill-blue-500 text-blue-500" : ""}`} />
        </Button>
      </div>
      <div className="absolute bottom-2 right-2">
        <Badge variant="secondary" className="text-xs">
          1 of {template.pages} Pages
        </Badge>
      </div>
    </div>
  );
}

export function TemplateGrid({ templates, onPreview, onToggleFavorite, onToggleBookmark }: {
  templates: Template[];
  onPreview: (id: string) => void;
  onToggleFavorite: (id: string, e: React.MouseEvent) => void;
  onToggleBookmark: (id: string, e: React.MouseEvent) => void;
}) {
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

