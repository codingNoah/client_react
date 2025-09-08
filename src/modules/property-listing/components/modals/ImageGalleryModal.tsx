import React from "react";
import {
  DndContext,
  closestCenter,
  type DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  UploadCloud,
  LinkIcon,
  Check,
  GripVertical,
  Pin,
  Pencil,
  Trash2,
  X,
  RotateCcw,
} from "lucide-react";
import { usePropertyData } from "../../context/usePropertyData";
import { useComponentUpload } from "@/lib/upload/useComponentUpload";
import { usePropertyCoreUpdateMutation } from "@/redux/api/property/propertyApi";
import { useApiMutation } from "@/hooks/useApiMutation";
import { appToast } from "@/lib/appToast";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import PropertyLocation from "../PropertyLocation";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payload?: { propertyId: string };
};

// Extended gallery item for upload integration
type GalleryItem = {
  id: string; // stable UI + dnd key
  src: string; // object URL or resolved preview URL
  file?: File; // present only for new uploads
  uploaderFileId?: string; // maps to useComponentUpload item.fileId
  s3Key?: string; // set when upload done
  isNew: boolean; // true if added this modal session
  uploadStatus?: "uploading" | "done" | "error" | "cancelled"; // tracked from uploader
  progressPct?: number; // percent progress
  errorMsg?: string; // upload error
  objectUrl?: string; // for later revocation
};

// Detect if the primary pointer is coarse (touch) so we can adapt UI (no hover)
function useIsCoarsePointer() {
  const [isCoarse, setIsCoarse] = React.useState<boolean>(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(hover: none), (pointer: coarse)").matches
      : false,
  );
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(hover: none), (pointer: coarse)");
    const handler = (e: MediaQueryListEvent) => setIsCoarse(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return isCoarse;
}

const genId = () => Math.random().toString(36).slice(2, 11);

// Sortable Thumbnail component (now aware of upload state)
const SortableThumb: React.FC<{
  id: string;
  index: number;
  item: GalleryItem;
  onPin: (e: React.MouseEvent, index: number) => void;
  onDelete: (e: React.MouseEvent, index: number) => void;
  onEdit: (e: React.MouseEvent, index: number) => void;
  isActive: boolean;
  setActive: (id: string | null) => void;
  alwaysShowActions: boolean;
  onRetry: (id: string) => void;
  onCancelUpload: (id: string) => void;
}> = ({
  id,
  index,
  item,
  onPin,
  onDelete,
  onEdit,
  isActive,
  setActive,
  alwaysShowActions,
  onRetry,
  onCancelUpload,
}) => {
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
    opacity: isDragging ? 0.4 : 1,
  };
  const isCover = index === 0;
  const uploading = item.uploadStatus === "uploading";
  const errored = item.uploadStatus === "error";
  const cancelled = item.uploadStatus === "cancelled";
  const done = item.uploadStatus === "done";
  const showNewBadge = item.isNew && done;
  return (
    <button
      ref={setNodeRef}
      type="button"
      className={`group relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-md border ${
        isCover ? "border-primary ring-primary/30 ring-2" : "border-transparent"
      } focus:outline-none`}
      style={style}
      onClick={(e) => {
        // Toggle active state on tap/click (esp. for touch devices)
        e.stopPropagation();
        setActive(isActive ? null : id);
      }}
      aria-pressed={isActive}
      aria-label={`Image ${index + 1}${isCover ? " (cover)" : ""}`}
    >
      <img
        src={item.src}
        alt={`thumb-${index}`}
        className="h-full w-full object-cover"
      />
      {uploading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 text-white">
          <div className="mb-1 text-xs font-medium">Uploading</div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white/30">
            <span className="text-[11px] font-semibold">
              {Math.round(item.progressPct ?? 0)}%
            </span>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onCancelUpload(id);
            }}
            className="mt-2 inline-flex items-center gap-1 rounded bg-white/15 px-2 py-0.5 text-[10px] hover:bg-white/25"
          >
            <X className="h-3 w-3" /> Cancel
          </button>
        </div>
      )}
      {errored && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-600/60 p-2 text-center text-white">
          <div className="mb-1 text-[11px] font-semibold">Upload failed</div>
          <div className="line-clamp-2 text-[10px] opacity-90">
            {item.errorMsg || "Error"}
          </div>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRetry(id);
              }}
              className="inline-flex items-center gap-1 rounded bg-white/20 px-2 py-0.5 text-[10px] font-medium hover:bg-white/30"
            >
              <RotateCcw className="h-3 w-3" /> Retry
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(e as any, index);
              }}
              className="inline-flex items-center gap-1 rounded bg-white/20 px-2 py-0.5 text-[10px] font-medium hover:bg-white/30"
            >
              <Trash2 className="h-3 w-3" /> Remove
            </button>
          </div>
        </div>
      )}
      {cancelled && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-900/50 p-2 text-center text-white">
          <div className="text-[11px] font-semibold">Cancelled</div>
        </div>
      )}
      {showNewBadge && (
        <span className="bg-primary text-primary-foreground absolute top-1 left-1 rounded px-1.5 py-[2px] text-[10px] font-medium shadow">
          New
        </span>
      )}
      {isCover && (
        <div className="bg-primary text-primary-foreground absolute top-2 right-2 inline-flex h-6 w-6 items-center justify-center rounded-full shadow-sm transition group-hover:opacity-0">
          <Check className="h-3.5 w-3.5" />
        </div>
      )}
      <div
        className={`pointer-events-none absolute inset-0 transition ${
          alwaysShowActions || isActive
            ? "opacity-100"
            : "opacity-0 group-hover:opacity-100"
        }`}
      >
        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => e.stopPropagation()}
          className="bg-card/50 hover:bg-card pointer-events-auto absolute top-2 left-2 size-6 shadow-sm backdrop-blur-sm transition active:cursor-grabbing"
          title="Drag to reorder"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4" />
        </Button>
        {!isCover && done && (
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => onPin(e, index)}
            className="bg-card/50 hover:bg-card pointer-events-auto absolute top-2 right-2 size-6 shadow-sm backdrop-blur-sm transition"
            title="Make cover"
          >
            <Pin className="h-4 w-4" />
          </Button>
        )}
        {done && (
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => onDelete(e, index)}
            className="bg-card/50 hover:bg-card pointer-events-auto absolute bottom-2 left-2 size-6 shadow-sm backdrop-blur-sm transition"
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
        {done && (
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => onEdit(e, index)}
            className="bg-card/50 hover:bg-card pointer-events-auto absolute right-2 bottom-2 size-6 shadow-sm backdrop-blur-sm transition"
            title="Edit"
          >
            <Pencil className="h-4 w-4" />
          </Button>
        )}
      </div>
    </button>
  );
};

export default function ImageGalleryModal({ open, onOpenChange }: Props) {
  // Start empty; backend previews will be integrated later.
  const [items, setItems] = React.useState<GalleryItem[]>([]);
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [isDragOverDialog, setIsDragOverDialog] = React.useState(false);
  const [showUnsavedConfirm, setShowUnsavedConfirm] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const dialogRef = React.useRef<HTMLDivElement | null>(null);
  const isCoarse = useIsCoarsePointer();
  const {
    propertyId,
    data: propertyData,
    imagePreviews,
    getPreviews,
  } = usePropertyData();
  const uploader = useComponentUpload();
  const [updateProperty] = usePropertyCoreUpdateMutation();
  const [executeUpdateProperty, { isLoading: UpdatingProperty }] =
    useApiMutation(updateProperty, {
      onSuccess: () => {
        appToast.success("Property updated successfully");
        // Mark new items as persisted and update baseline
        const currentKeys = items
          .filter((i) => i.s3Key)
          .map((i) => i.s3Key!) as string[];
        initialKeysRef.current = currentKeys;
        setItems((prev) => prev.map((it) => ({ ...it, isNew: false })));
      },
      onApiError: (response) => {
        if (response && response.message) {
          appToast.error("Property update failed", {
            description: response.message || "Please try again later.",
          });
        }
      },
    });

  async function handleSave() {
    if (!propertyId) return;
    // Ensure all uploads finished
    const uploading = items.some((i) => i.uploadStatus === "uploading");
    if (uploading) {
      appToast.error("Uploads still in progress", {
        description: "Please wait until all uploads complete.",
      });
      return;
    }
    // Build ordered list of s3 keys (exclude errored/cancelled or incomplete)
    const ordered = items.filter(
      (i) =>
        i.s3Key && i.uploadStatus !== "error" && i.uploadStatus !== "cancelled",
    );
    if (!ordered.length) {
      appToast.error("Nothing to save");
      return;
    }
    const payloadImages = ordered.map((it, idx) => ({
      s3_key: it.s3Key!,
      order: String(idx),
    }));
    await executeUpdateProperty({
      id: propertyId,
      data: { images: payloadImages },
    });
  }

  // Baseline initial s3 key order for unsaved-change detection
  const initialKeysRef = React.useRef<string[]>([]);
  const initializedRef = React.useRef(false);

  // Initialize items from backend when modal opens first time in this session
  React.useEffect(() => {
    if (!open) return;
    if (initializedRef.current) return;
    const backendImages: { s3_key: string; order?: string | number }[] =
      (propertyData as any)?.images || [];
    initialKeysRef.current = backendImages.map((i) => i.s3_key);
    // Seed items with placeholders; previews will fill src
    const seeded: GalleryItem[] = backendImages.map((img) => ({
      id: genId(),
      src: "", // will update when preview arrives
      s3Key: img.s3_key,
      isNew: false,
      uploadStatus: "done",
    }));
    setItems(seeded);
    // Trigger preview fetch
    getPreviews();
    initializedRef.current = true;
  }, [open, propertyData, getPreviews]);

  // Update item src when previews load/refresh
  React.useEffect(() => {
    if (!imagePreviews?.length) return;
    setItems((prev) => {
      let changed = false;
      const map = new Map(imagePreviews.map((p) => [p.s3Key, p]));
      const next = prev.map((it) => {
        if (!it.s3Key) return it;
        const pv = map.get(it.s3Key);
        if (!pv || pv.status !== "ready" || !pv.previewUrl) return it;
        if (it.src !== pv.previewUrl) {
          changed = true;
          return { ...it, src: pv.previewUrl };
        }
        return it;
      });
      return changed ? next : prev;
    });
  }, [imagePreviews]);

  // Sync uploader state into gallery items (associate by File reference & update progress/status)
  React.useEffect(() => {
    if (!uploader.items.length) return;
    setItems((prev) => {
      let changed = false;
      const next = prev.map((g) => {
        // Attach uploaderFileId if not yet linked
        if (g.file && !g.uploaderFileId) {
          const attach = uploader.items.find((u) => u.file === g.file);
          if (attach) {
            changed = true;
            g = { ...g, uploaderFileId: attach.fileId };
          }
        }
        if (!g.uploaderFileId) return g;
        const up = uploader.items.find((u) => u.fileId === g.uploaderFileId);
        if (!up) return g;
        const progressPct =
          up.progress?.percent ?? (up.status === "done" ? 100 : g.progressPct);
        const s3Key = up.result?.s3Key || g.s3Key;
        const uploadStatus = up.status as GalleryItem["uploadStatus"];
        const errorMsg = up.error?.message;
        if (
          progressPct !== g.progressPct ||
          s3Key !== g.s3Key ||
          uploadStatus !== g.uploadStatus ||
          errorMsg !== g.errorMsg
        ) {
          changed = true;
          return { ...g, progressPct, s3Key, uploadStatus, errorMsg };
        }
        return g;
      });
      return changed ? next : prev;
    });
  }, [uploader.items]);

  // Close active overlay when clicking outside thumbnails
  React.useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (!dialogRef.current) return;
      if (e.target instanceof Node && dialogRef.current.contains(e.target)) {
        // If click lands on a button inside a thumbnail keep it
        const btn = (e.target as HTMLElement).closest(
          "button[data-thumb-root]",
        );
        if (!btn) setActiveId(null);
      } else {
        setActiveId(null);
      }
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, [open]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const handlePin = (e: React.MouseEvent, idx: number) => {
    e.stopPropagation();
    if (idx === 0) return;
    setItems((prev) => {
      const next = [...prev];
      const [picked] = next.splice(idx, 1);
      next.unshift(picked);
      return next;
    });
  };

  const handleDelete = (e: React.MouseEvent, idx: number) => {
    e.stopPropagation();
    setItems((prev) => {
      const target = prev[idx];
      if (target?.uploaderFileId) uploader.cancelFile(target.uploaderFileId);
      if (target?.objectUrl) URL.revokeObjectURL(target.objectUrl);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleEdit = (e: React.MouseEvent, idx: number) => {
    e.stopPropagation();
    console.log("edit image at index", idx);
  };

  const handleDragStart = () => {};
  const handleDragEnd = (event: DragEndEvent) => {
    const { active: activeDrag, over } = event;
    if (!over || activeDrag.id === over.id) return;
    setItems((prev) => {
      const oldIndex = prev.findIndex((it) => it.id === activeDrag.id);
      const newIndex = prev.findIndex((it) => it.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return prev;
      return arrayMove(prev, oldIndex, newIndex);
    });
  };

  const onFiles = React.useCallback(
    (files: FileList | null) => {
      if (!files) return;
      const additions: GalleryItem[] = [];
      Array.from(files).forEach((file) => {
        const lower = file.name.toLowerCase();
        if (
          !(
            lower.endsWith(".jpg") ||
            lower.endsWith(".jpeg") ||
            lower.endsWith(".png") ||
            lower.endsWith(".mp4")
          )
        )
          return;
        const objectUrl = URL.createObjectURL(file);
        // Start upload immediately
        uploader.uploadFileNow({
          file,
          module: "PROPERTY_IMAGES",
          entityId: (propertyId as any) || "unknown-property",
        });
        additions.push({
          id: genId(),
          src: objectUrl,
          objectUrl,
          file,
          isNew: true,
          uploadStatus: "uploading",
          progressPct: 0,
        });
      });
      if (additions.length) setItems((prev) => [...prev, ...additions]);
    },
    [uploader, propertyId],
  );

  const handleDialogDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOverDialog(true);
  };
  const handleDialogDragLeave = (e: React.DragEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragOverDialog(false);
    }
  };
  const handleDialogDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOverDialog(false);
    onFiles(e.dataTransfer.files);
  };

  const dialogGlow = isDragOverDialog
    ? "ring-4 ring-primary/40 shadow-[0_0_0_4px_rgba(0,0,0,0.05)]"
    : "";

  // Retry upload
  const handleRetry = (galleryId: string) => {
    const item = items.find((i) => i.id === galleryId);
    if (!item || !item.file) return;
    setItems((prev) =>
      prev.map((g) =>
        g.id === galleryId
          ? {
              ...g,
              uploaderFileId: undefined,
              uploadStatus: "uploading",
              progressPct: 0,
              errorMsg: undefined,
            }
          : g,
      ),
    );
    uploader.uploadFileNow({
      file: item.file,
      module: "PROPERTY_IMAGES",
      entityId: (propertyId as any) || "unknown-property",
    });
  };

  const handleCancelUpload = (galleryId: string) => {
    const item = items.find((i) => i.id === galleryId);
    if (item?.uploaderFileId) {
      uploader.cancelFile(item.uploaderFileId);
    }
    setItems((prev) => {
      const target = prev.find((i) => i.id === galleryId);
      if (target?.objectUrl) URL.revokeObjectURL(target.objectUrl);
      return prev.filter((i) => i.id !== galleryId);
    });
  };

  // Cleanup on unmount / modal close
  React.useEffect(() => {
    if (!open) return;
    return () => {
      items.forEach((i) => i.objectUrl && URL.revokeObjectURL(i.objectUrl));
      uploader.cancelAll();
      uploader.reset();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Unsaved change detection
  const hasUnsavedChanges = React.useMemo(() => {
    const current = items
      .filter((i) => i.s3Key)
      .map((i) => i.s3Key!) as string[];
    const baseline = initialKeysRef.current;
    if (items.some((i) => i.isNew)) return true;
    if (current.length !== baseline.length) return true;
    for (let i = 0; i < current.length; i++)
      if (current[i] !== baseline[i]) return true;
    return false;
  }, [items]);

  const anyUploading = items.some((i) => i.uploadStatus === "uploading");
  const anyError = items.some((i) => i.uploadStatus === "error");
  // Previews still resolving for backend-seeded items (those with s3Key but no src yet)
  const loadingPreviews = items.some((i) => i.s3Key && !i.file && !i.src);

  const requestClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      if (hasUnsavedChanges) {
        setShowUnsavedConfirm(true);
        return;
      }
    }
    onOpenChange(nextOpen);
  };

  const discardChanges = () => {
    // Reconstruct baseline state
    const baselineKeys = initialKeysRef.current;
    const next: GalleryItem[] = baselineKeys.map((k) => ({
      id: genId(),
      src: items.find((i) => i.s3Key === k)?.src || "",
      s3Key: k,
      isNew: false,
      uploadStatus: "done",
    }));
    setItems(next);
    setShowUnsavedConfirm(false);
    onOpenChange(false);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={requestClose}>
        <DialogContent
          ref={dialogRef}
          className={`flex max-h-dvh w-full max-w-[1100px] flex-col overflow-hidden p-0 transition-shadow md:min-w-[90vw] lg:min-w-[60vw] ${dialogGlow}`}
          onDragOver={handleDialogDragOver}
          onDragLeave={handleDialogDragLeave}
          onDrop={handleDialogDrop}
        >
          <DialogHeader className="space-y-2 px-4 pt-4 sm:px-6 sm:pt-6">
            <div className="flex flex-row items-center space-x-2">
              <DialogTitle className="font-semibold tracking-tight">
                Property Images
              </DialogTitle>
              <div className="text-muted-foreground text-xs sm:text-sm">
                Saved 2 minutes ago
              </div>
            </div>
            <PropertyLocation />
          </DialogHeader>

          <div className="flex-1 overflow-y-auto">
            <div className="space-y-6 px-4 pb-4 sm:px-6 sm:pb-6">
              {/* <div className="space-y-2">
                <Label
                  htmlFor="driveLink"
                  className="text-xs font-medium sm:text-sm"
                >
                  Drive link for Images
                </Label>
                <div className="flex flex-col gap-3 sm:flex-row sm:gap-2">
                  <div className="relative flex-1">
                    <LinkIcon className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                    <Input
                      id="driveLink"
                      placeholder="https://drive.google.com/..."
                      className="pl-9 text-sm"
                    />
                  </div>
                  <Button
                    type="button"
                    className="px-6 py-2 text-sm whitespace-nowrap"
                  >
                    Submit
                  </Button>
                </div>
              </div>

              <Separator /> */}

              <div className="hidden gap-6 md:grid md:grid-cols-2">
                <div className="bg-muted as relative flex h-64 items-center justify-center overflow-hidden rounded-lg">
                  {loadingPreviews ? (
                    <Skeleton className="h-full w-full" />
                  ) : items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-4 text-center">
                      <p className="mb-2 text-sm font-medium">
                        No images uploaded
                      </p>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        Upload Images
                      </Button>
                    </div>
                  ) : (
                    <img
                      src={items[0]?.src}
                      alt="Selected preview"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div
                  role="button"
                  tabIndex={0}
                  aria-label="Upload images or videos"
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onFiles(e.dataTransfer.files);
                  }}
                  className="border-muted-foreground/25 bg-muted/30 hover:bg-muted/50 focus-visible:ring-primary flex h-full min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed text-center transition-colors outline-none focus-visible:ring-2"
                >
                  <UploadCloud className="text-muted-foreground mb-3 h-12 w-12" />
                  <div className="text-base font-medium">
                    Click or Drop to upload
                  </div>
                  <div className="text-muted-foreground text-xs">
                    Images or videos (mp4, jpg, png)
                  </div>
                  <input
                    ref={fileInputRef}
                    id="upload"
                    type="file"
                    className="hidden"
                    multiple
                    accept="image/jpeg,image/png,video/mp4"
                    onChange={(e) => onFiles(e.target.files)}
                  />
                </div>
              </div>

              <div className="space-y-6 md:hidden">
                <div className="bg-muted relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg">
                  {loadingPreviews ? (
                    <Skeleton className="h-full w-full" />
                  ) : items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-4 text-center">
                      <p className="mb-2 text-sm font-medium">
                        No images uploaded
                      </p>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        Upload Images
                      </Button>
                    </div>
                  ) : (
                    <img
                      src={items[0]?.src}
                      alt="Selected preview"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div
                  role="button"
                  tabIndex={0}
                  aria-label="Upload images or videos"
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onFiles(e.dataTransfer.files);
                  }}
                  className="border-muted-foreground/25 bg-muted/30 hover:bg-muted/50 focus-visible:ring-primary flex min-h-[180px] cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition-colors outline-none focus-visible:ring-2"
                >
                  <UploadCloud className="text-muted-foreground mb-2 h-10 w-10" />
                  <div className="text-sm font-medium">Upload Images</div>
                  <div className="text-muted-foreground text-[10px]">
                    mp4, jpg, png
                  </div>
                  <input
                    ref={fileInputRef}
                    id="upload-mobile"
                    type="file"
                    className="hidden"
                    multiple
                    accept="image/jpeg,image/png,video/mp4"
                    onChange={(e) => onFiles(e.target.files)}
                  />
                </div>
              </div>

              <div>
                {loadingPreviews ? (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 md:grid-cols-6 lg:grid-cols-8">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <Skeleton
                        key={i}
                        className="aspect-[4/3] w-full rounded-md"
                      />
                    ))}
                  </div>
                ) : items.length > 0 ? (
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                  >
                    <SortableContext
                      items={items.map((it) => it.id)}
                      strategy={rectSortingStrategy}
                    >
                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 md:grid-cols-6 lg:grid-cols-8">
                        {items.map((it, i) => (
                          <SortableThumb
                            key={it.id}
                            id={it.id}
                            index={i}
                            item={it}
                            onPin={handlePin}
                            onDelete={handleDelete}
                            onEdit={handleEdit}
                            isActive={activeId === it.id}
                            setActive={setActiveId}
                            alwaysShowActions={isCoarse && activeId === it.id}
                            onRetry={handleRetry}
                            onCancelUpload={handleCancelUpload}
                            data-thumb-root
                          />
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                ) : null}
              </div>
            </div>
          </div>

          <DialogFooter className="gap-3 px-4 pt-2 pb-4 sm:px-6 sm:pb-6">
            <div className="flex flex-1" />
            <div className="flex flex-col gap-2 sm:flex-row sm:gap-3">
              <Button
                variant="ghost"
                onClick={() => onOpenChange(false)}
                className="order-2 sm:order-1"
              >
                Cancel
              </Button>
              <Button
                className="order-1 sm:order-2"
                disabled={
                  anyUploading ||
                  loadingPreviews ||
                  UpdatingProperty ||
                  !items.some((i) => i.s3Key) ||
                  (!hasUnsavedChanges && !anyError)
                }
                onClick={handleSave}
              >
                {UpdatingProperty ? "Saving..." : "Save"}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <AlertDialog
        open={showUnsavedConfirm}
        onOpenChange={setShowUnsavedConfirm}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard changes?</AlertDialogTitle>
            <AlertDialogDescription>
              You have unsaved image changes. If you leave now, they will be
              lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setShowUnsavedConfirm(false)}>
              Keep Editing
            </AlertDialogCancel>
            <AlertDialogAction onClick={discardChanges}>
              Discard
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
