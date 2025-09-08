import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import MakeFavorite from "@/assets/icons/templates/act_favorite.svg?react";
import MakeUnfavorite from "@/assets/icons/templates/active_favorite.svg?react";
import type { Template } from "./types";

export function TemplateCard({ template, onPreview, onToggleFavorite }: {
  template: Template;
  onPreview: (id: string) => void;
  onToggleFavorite: (id: string, e: React.MouseEvent) => void;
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
          {template.isFavorite ? (
            <MakeUnfavorite className="h-4 w-4" />
          ) : (
            <MakeFavorite className="h-4 w-4" />
          )}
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

export function TemplateGrid({ templates, onPreview, onToggleFavorite, isLoading = false, isAppending = false, emptyMessage = "No templates found" }: {
  templates: Template[];
  onPreview: (id: string) => void;
  onToggleFavorite: (id: string, e: React.MouseEvent) => void;
  isLoading?: boolean;
  isAppending?: boolean;
  emptyMessage?: string;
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
  if (!templates || templates.length === 0) {
    return (
      <div className="flex items-center justify-center py-12 text-sm text-muted-foreground">
        {emptyMessage}
      </div>
    );
  }
  // De-duplicate by id to avoid React key warnings when pages or filters cause repeats
  const unique = Array.from(new Map(templates.map(t => [t.id, t])).values());
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {unique.map((t) => (
        <TemplateCard
          key={t.id}
          template={t}
          onPreview={onPreview}
          onToggleFavorite={onToggleFavorite}
          
        />
      ))}
      {isAppending && (
        <>
          {[...Array(3)].map((_, idx) => (
            <div key={`append-skel-${idx}`} className="relative border rounded-lg overflow-hidden">
              <Skeleton className="aspect-[4/3] w-full" />
              <div className="absolute top-2 right-2 flex gap-1">
                <Skeleton className="h-8 w-8 rounded" />
              </div>
              <div className="absolute bottom-2 right-2">
                <Skeleton className="h-5 w-24 rounded" />
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

