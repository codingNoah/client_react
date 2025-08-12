"use client";

import { Button } from "@/components/ui/button";
import { Eye, Plus, Trash2, Upload } from "lucide-react";
import clsx from "clsx";

export function DocumentCard({
  title,
  isCustom = false,
  onUpload,
  onAddCustom,
  previewUrl,
  onPreview,
  onDelete,
  count,
}: {
  title: string;
  isCustom?: boolean;
  onUpload: () => void;
  onAddCustom?: () => void;
  previewUrl?: string | null;
  onPreview?: () => void;
  onDelete?: () => void;
  count?: number;
}) {
  return (
    <div className={clsx("relative bg-[#1179EC0F] rounded-lg p-4 h-24 flex items-center justify-between hover:bg-gray-100 transition-colors", isCustom && "bg-card border-dashed border-2 border-gray-300 justify-center")}> 
      <span className="text-sm font-[400] text-card-foreground">{title}</span>
      {typeof count === "number" && count > 0 && (
        <span className="absolute top-1 right-1 z-5 bg-primary text-primary-foreground text-xs rounded-full px-2 py-0.5">
          {count}
        </span>
      )}
      {isCustom ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 text-gray-400 hover:text-gray-600"
          onClick={onAddCustom}
        >
          +
        </Button>
      ) : (
        previewUrl ? (
          <div className="relative mr-[-0.875rem] h-[5.875rem] w-28 shrink-0 rounded-lg overflow-hidden">
            <img src={previewUrl} alt={`${title} preview`} className="h-full w-full object-cover" />
            <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white flex items-center justify-between px-2 py-1.5">
              <button
                type="button"
                className="p-1 hover:bg-white/10 rounded cursor-pointer transition-colors"
                onClick={onUpload}
              >
                <Plus className="h-4 w-4" />
              </button>
              <div className="h-4 w-px bg-white/30" />
              <button
                type="button"
                className="p-1 hover:bg-white/10 rounded cursor-pointer transition-colors"
                onClick={onPreview}
              >
                <Eye className="h-4 w-4" />
              </button>
              <div className="h-4 w-px bg-white/30" />
              <button
                type="button"
                className="p-1 hover:bg-white/10 rounded cursor-pointer transition-colors"
                onClick={onDelete}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <Button type="button" variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={onUpload}>
            <div className="h-8 w-8 rounded-full border-2 border-gray-300 flex items-center justify-center hover:border-gray-400 transition-colors">
              <Upload className="h-4 w-4 text-gray-400" />
            </div>
          </Button>
        )
      )}
    </div>
  );
}

