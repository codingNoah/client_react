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
  readOnly = false,
}: {
  title: string;
  isCustom?: boolean;
  onUpload: () => void;
  onAddCustom?: () => void;
  previewUrl?: string | null;
  onPreview?: () => void;
  onDelete?: () => void;
  count?: number;
  readOnly?: boolean;
}) {
  return (
    <div
      className={clsx(
        "hover:bg-accent relative flex h-24 items-center justify-between rounded-lg bg-[#1179EC0F] p-4 transition-colors",
        isCustom &&
          "bg-card cursor-pointer justify-center border-2 border-dashed border-gray-300",
      )}
      onClick={isCustom ? onAddCustom : () => {}}
    >
      <span className="text-card-foreground text-sm font-[400]">{title}</span>
      {typeof count === "number" && count > 0 && (
        <span className="bg-primary text-primary-foreground absolute top-1 right-1 z-5 rounded-full px-2 py-0.5 text-xs">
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
      ) : previewUrl ? (
        <div className="relative mr-[-0.875rem] h-[5.875rem] w-28 shrink-0 overflow-hidden rounded-lg">
          <img
            src={previewUrl}
            alt={`${title} preview`}
            className="h-full w-full object-cover"
          />
          <div className="text-card absolute right-0 bottom-0 left-0 flex items-center justify-center gap-2 bg-black/50 px-2 py-1.5">
            {readOnly ? (
              <button
                type="button"
                className="hover:bg-card/10 cursor-pointer rounded p-1 transition-colors"
                onClick={onPreview}
                title="View"
              >
                <Eye className="h-4 w-4" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="hover:bg-card/10 cursor-pointer rounded p-1 transition-colors"
                  onClick={onUpload}
                  title="Add"
                >
                  <Plus className="h-4 w-4" />
                </button>
                <div className="bg-card/30 h-4 w-px" />
                <button
                  type="button"
                  className="hover:bg-card/10 cursor-pointer rounded p-1 transition-colors"
                  onClick={onPreview}
                  title="Preview"
                >
                  <Eye className="h-4 w-4" />
                </button>
                <div className="bg-card/30 h-4 w-px" />
                <button
                  type="button"
                  className="hover:bg-card/10 cursor-pointer rounded p-1 transition-colors"
                  onClick={onDelete}
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </div>
      ) : readOnly ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
          onClick={onPreview}
          title="View"
        >
          <div className="border-border flex h-8 w-8 items-center justify-center rounded-full border-2">
            <Eye className="text-muted-foreground h-4 w-4" />
          </div>
        </Button>
      ) : (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
          onClick={onUpload}
        >
          <div className="border-border hover:border-border/10 flex h-8 w-8 items-center justify-center rounded-full border-2 transition-colors">
            <Upload className="text-muted-foreground h-4 w-4" />
          </div>
        </Button>
      )}
    </div>
  );
}
