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
} from "lucide-react";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payload?: { propertyId: string };
};

type GalleryItem = { id: string; src: string };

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

// Sortable Thumbnail component
const SortableThumb: React.FC<{
  id: string;
  index: number;
  src: string;
  onPin: (e: React.MouseEvent, index: number) => void;
  onDelete: (e: React.MouseEvent, index: number) => void;
  onEdit: (e: React.MouseEvent, index: number) => void;
  isActive: boolean;
  setActive: (id: string | null) => void;
  alwaysShowActions: boolean;
}> = ({
  id,
  index,
  src,
  onPin,
  onDelete,
  onEdit,
  isActive,
  setActive,
  alwaysShowActions,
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
        src={src}
        alt={`thumb-${index}`}
        className="h-full w-full object-cover"
      />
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
        {!isCover && (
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
        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => onDelete(e, index)}
          className="bg-card/50 hover:bg-card pointer-events-auto absolute bottom-2 left-2 size-6 shadow-sm backdrop-blur-sm transition"
          title="Delete"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => onEdit(e, index)}
          className="bg-card/50 hover:bg-card pointer-events-auto absolute right-2 bottom-2 size-6 shadow-sm backdrop-blur-sm transition"
          title="Edit"
        >
          <Pencil className="h-4 w-4" />
        </Button>
      </div>
    </button>
  );
};

export default function ImageGalleryModal({ open, onOpenChange }: Props) {
  const initialImages = React.useMemo(
    () =>
      [
        "https://images.unsplash.com/photo-1505691938895-1758d7feb511?q=80&w=1600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=1600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=1600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1505691938895-1758d7feb511?q=80&w=1600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1501183638710-841dd1904471?q=80&w=1600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1570129477492-45c003edd2be?q=80&w=1600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1570129477492-45c003edd2be?q=80&w=1600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?q=80&w=1600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?q=80&w=1600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1460317442991-0ec209397118?q=80&w=1600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1501183638710-841dd1904471?q=80&w=1600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1570129477492-45c003edd2be?q=80&w=1600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?q=80&w=1600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1460317442991-0ec209397118?q=80&w=1600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1505839673365-e3971f8d9184?q=80&w=1600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1484154218962-a197022b5858?q=80&w=1600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1523217582562-09d0def993a6?q=80&w=1600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1523217582562-09d0def993a6?q=80&w=1600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1523217582562-09d0def993a6?q=80&w=1600&auto=format&fit=crop",
      ].map((src) => ({ id: genId(), src })),
    [],
  );

  const [items, setItems] = React.useState<GalleryItem[]>(() => initialImages);
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [isDragOverDialog, setIsDragOverDialog] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const dialogRef = React.useRef<HTMLDivElement | null>(null);
  const isCoarse = useIsCoarsePointer();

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
    setItems((prev) => prev.filter((_, i) => i !== idx));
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

  const onFiles = React.useCallback((files: FileList | null) => {
    if (!files) return;
    const valid: GalleryItem[] = [];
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
      const url = URL.createObjectURL(file);
      valid.push({ id: genId(), src: url });
    });
    if (valid.length) setItems((prev) => [...prev, ...valid]);
  }, []);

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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        ref={dialogRef}
        className={`flex max-h-dvh w-full max-w-[1100px] flex-col overflow-hidden p-0 transition-shadow md:min-w-[90vw] lg:min-w-[60vw] ${dialogGlow}`}
        onDragOver={handleDialogDragOver}
        onDragLeave={handleDialogDragLeave}
        onDrop={handleDialogDrop}
      >
        <DialogHeader className="flex flex-row items-center px-4 pt-4 sm:px-6 sm:pt-6">
          <DialogTitle className="text-lg font-semibold tracking-tight sm:text-xl">
            Property Images
          </DialogTitle>
          <div className="text-muted-foreground text-xs sm:text-sm">
            Saved 2 minutes ago
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto">
          <div className="space-y-6 px-4 pb-4 sm:px-6 sm:pb-6">
            <div className="space-y-2">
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

            <Separator />

            <div className="hidden gap-6 md:grid md:grid-cols-2">
              <div className="bg-muted as h-64 overflow-hidden rounded-lg">
                <img
                  src={items[0]?.src}
                  alt="Selected preview"
                  className="h-full w-full object-cover"
                />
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
              <div className="bg-muted aspect-[4/3] overflow-hidden rounded-lg">
                <img
                  src={items[0]?.src}
                  alt="Selected preview"
                  className="h-full w-full object-cover"
                />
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
                        src={it.src}
                        onPin={handlePin}
                        onDelete={handleDelete}
                        onEdit={handleEdit}
                        isActive={activeId === it.id}
                        setActive={setActiveId}
                        alwaysShowActions={isCoarse && activeId === it.id}
                        // mark root for outside click logic
                        data-thumb-root
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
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
            <Button className="order-1 sm:order-2">Save</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
