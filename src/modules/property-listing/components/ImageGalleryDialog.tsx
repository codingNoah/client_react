import React, { useState, useCallback, useEffect } from "react";
import { Dialog, DialogContent, DialogClose } from "@/components/ui/dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { PropertyImage } from "@/components/shared/PropertyImage";
import { cn } from "@/lib/utils";
import { usePropertyData } from "../context/usePropertyData";
import { AspectRatio } from "@/components/ui/aspect-ratio";

interface ImageGalleryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  images?: string[]; // list of URLs
  className?: string;
}

// Pattern: row1: 1 image (full width), row2: 2 images (half), row3: 1, row4: 2 ...
// We'll map images into rows following this repeating sequence [1,2].
function buildRows(imgs: string[]) {
  const pattern = [1, 2];
  const rows: string[][] = [];
  let idx = 0;
  let patternIdx = 0;
  while (idx < imgs.length) {
    const take = pattern[patternIdx % pattern.length];
    rows.push(imgs.slice(idx, idx + take));
    idx += take;
    patternIdx += 1;
  }
  return rows;
}

export const ImageGalleryDialog: React.FC<ImageGalleryDialogProps> = ({
  open,
  onOpenChange,
  className,
}) => {
  const {
    data: propertyDataValue,
    getPreviews,

    imagePreviews,
  } = usePropertyData();

  const images = imagePreviews.map((img) => img.previewUrl || "");

  useEffect(() => {
    getPreviews();
  }, [getPreviews, propertyDataValue]);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [current, setCurrent] = useState(0);

  const rows = buildRows(images);

  const openViewerAt = (index: number) => {
    setCurrent(index);
    setViewerOpen(true);
  };

  const next = useCallback(() => {
    setCurrent((c) => (c + 1) % images.length);
  }, [images.length]);
  const prev = useCallback(() => {
    setCurrent((c) => (c - 1 + images.length) % images.length);
  }, [images.length]);

  // Keyboard navigation when fullscreen viewer open
  useEffect(() => {
    if (!viewerOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "Escape") setViewerOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [viewerOpen, next, prev]);

  // Compute flat index for each cell while rendering rows
  let runningIndex = 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className={cn(
          "bg-background flex h-[80vh] w-full min-w-[60vw] flex-col gap-4 p-4",
          className,
        )}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Gallery ({images.length})</h2>
          <DialogClose asChild>
            <button
              type="button"
              className="hover:bg-accent inline-flex h-8 w-8 items-center justify-center rounded-md border"
            >
              <X className="h-4 w-4" />
            </button>
          </DialogClose>
        </div>
        <div className="flex-1 overflow-y-auto pr-1">
          <div className="flex flex-col gap-4">
            {rows.map((row, rIdx) => {
              const single = row.length === 1; // full width row
              return (
                <div
                  key={rIdx}
                  className={cn(
                    "grid gap-4",
                    single ? "grid-cols-1" : "grid-cols-2",
                  )}
                >
                  {row.map((src, i) => {
                    const flatIndex = runningIndex++;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => openViewerAt(flatIndex)}
                        className="group focus:ring-ring relative w-full overflow-hidden rounded-lg border focus:ring-2 focus:outline-none"
                      >
                        <AspectRatio ratio={16 / 9} className="w-full">
                          <div className="relative h-full w-full">
                            <PropertyImage
                              src={src}
                              alt={`Image ${flatIndex + 1}`}
                              className="h-full w-full"
                              loading="lazy"
                            />
                            <span className="absolute right-1 bottom-1 rounded bg-black/50 px-1.5 py-0.5 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                              {flatIndex + 1}/{images.length}
                            </span>
                          </div>
                        </AspectRatio>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {viewerOpen && images.length > 0 && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4">
            <button
              type="button"
              className="absolute top-4 right-4 text-white opacity-80 hover:opacity-100"
              onClick={() => setViewerOpen(false)}
            >
              <X className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={prev}
              className="absolute top-1/2 left-4 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white backdrop-blur hover:bg-white/20"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <div className="flex w-full max-w-[90vw] items-center justify-center">
              <AspectRatio ratio={16 / 9} className="w-full max-w-[1200px]">
                <div className="relative flex h-full w-full items-center justify-center bg-black/30">
                  <img
                    src={images[current]}
                    alt={`Image ${current + 1}`}
                    className="h-full w-full rounded-md object-cover"
                  />
                </div>
              </AspectRatio>
            </div>
            <button
              type="button"
              onClick={next}
              className="absolute top-1/2 right-4 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white backdrop-blur hover:bg-white/20"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs font-medium text-white">
              {current + 1} / {images.length}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ImageGalleryDialog;
