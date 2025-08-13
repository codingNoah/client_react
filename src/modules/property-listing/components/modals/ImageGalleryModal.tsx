import React from "react";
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
import { ScrollArea } from "@/components/ui/scroll-area";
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

export default function ImageGalleryModal({ open, onOpenChange }: Props) {
  // sample images for UI only
  const initialImages = React.useMemo(
    () => [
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
    ],
    [],
  );

  const [items, setItems] = React.useState<string[]>(() => initialImages);
  const [active, setActive] = React.useState(0);

  const handlePin = (e: React.MouseEvent, idx: number) => {
    e.stopPropagation();
    if (idx === 0) return;
    setItems((prev) => {
      const next = [...prev];
      const [picked] = next.splice(idx, 1);
      next.unshift(picked);
      return next;
    });
    setActive(0);
  };

  const handleDelete = (e: React.MouseEvent, idx: number) => {
    e.stopPropagation();
    setItems((prev) => prev.filter((_, i) => i !== idx));
    setActive((a) => {
      if (idx === a) return 0;
      if (idx < a) return Math.max(0, a - 1);
      return a;
    });
  };

  const handleEdit = (e: React.MouseEvent, idx: number) => {
    e.stopPropagation();
    // hook up your edit flow here
    // e.g., open crop modal
    console.log("edit image at index", idx);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-[1100px] min-w-[52vw] overflow-hidden overflow-scroll p-0">
        <DialogHeader className="px-6 pt-6">
          <DialogTitle className="text-xl font-semibold tracking-tight">
            Property Images
          </DialogTitle>
          <div className="text-muted-foreground text-xs">
            Saved 2 minutes ago
          </div>
        </DialogHeader>

        <div className="space-y-5 px-6 pb-6">
          {/* Drive link row */}
          <div className="space-y-2">
            <Label htmlFor="driveLink" className="text-sm">
              Drive link for Images
            </Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <LinkIcon className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                <Input
                  id="driveLink"
                  placeholder="https://drive.google.com/..."
                  className="pl-9"
                />
              </div>
              <Button type="button">Submit</Button>
            </div>
          </div>

          <Separator />

          {/* Main content grid */}
          <div className="grid h-[24rem] grid-cols-12 gap-4">
            {/* Left: main preview */}
            <div className="col-span-12 h-full lg:col-span-7">
              <div className="bg-muted relative mx-auto h-[24rem] overflow-hidden rounded-lg">
                <img
                  src={items[active]}
                  alt="Selected preview"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            {/* Right: upload dropzone */}
            <div className="col-span-12 lg:col-span-5">
              <label
                htmlFor="upload"
                className="border-muted-foreground/25 bg-muted/30 hover:bg-muted/50 flex h-full min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed text-center transition-colors"
              >
                <UploadCloud className="text-muted-foreground mb-2 h-8 w-8" />
                <div className="text-sm font-medium">Click to upload</div>
                <div className="text-muted-foreground text-xs">
                  Images or videos (mp4, jpg, png)
                </div>
                <input id="upload" type="file" className="hidden" disabled />
              </label>
            </div>
          </div>

          {/* Thumbnails */}
          <ScrollArea className="max-h-[320px]">
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8">
              {items.map((src, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActive(i)}
                  className={`group relative h-24 w-24 shrink-0 overflow-hidden rounded-md border ${
                    active === i
                      ? "border-primary ring-primary/30 ring-2"
                      : "border-transparent"
                  } focus:outline-none`}
                >
                  <img
                    src={src}
                    alt={`thumb-${i}`}
                    className="h-full w-full object-cover"
                  />

                  {/* Active check (hidden on hover so action buttons look clean) */}
                  {active === i && (
                    <div className="bg-primary text-primary-foreground absolute top-2 right-2 inline-flex h-6 w-6 items-center justify-center rounded-full shadow-sm transition group-hover:opacity-0">
                      <Check className="h-3.5 w-3.5" />
                    </div>
                  )}

                  {/* Hover actions for thumbnails only */}
                  <div className="pointer-events-none absolute inset-0 opacity-0 transition group-hover:opacity-100">
                    {/* Drag handle */}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => e.stopPropagation()}
                      className="poing pointer-events-auto absolute top-2 left-2 size-6 bg-white/50 shadow-sm backdrop-blur-sm transition hover:bg-white active:cursor-grabbing"
                      title="Drag to reorder"
                    >
                      <GripVertical className="h-4 w-4" />
                    </Button>

                    {/* Pin (make cover) — hidden for the first image */}
                    {i !== 0 && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => handlePin(e, i)}
                        className="pointer-events-auto absolute top-2 right-2 size-6 bg-white/50 shadow-sm backdrop-blur-sm transition hover:bg-white"
                        title="Make cover"
                      >
                        <Pin className="h-4 w-4" />
                      </Button>
                    )}

                    {/* Delete */}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => handleDelete(e, i)}
                      className="pointer-events-auto absolute bottom-2 left-2 size-6 bg-white/50 shadow-sm backdrop-blur-sm transition hover:bg-white"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>

                    {/* Edit */}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => handleEdit(e, i)}
                      className="pointer-events-auto absolute right-2 bottom-2 size-6 bg-white/50 shadow-sm backdrop-blur-sm transition hover:bg-white"
                      title="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>

        <DialogFooter className="px-6 pb-6">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
