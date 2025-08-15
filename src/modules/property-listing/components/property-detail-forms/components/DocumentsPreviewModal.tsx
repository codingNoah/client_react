import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Eye, Trash2, X } from "lucide-react";
import { Separator } from "@radix-ui/react-separator";

export function DocumentsPreviewModal({
  open,
  onOpenChange,
  documentType,
  previews,
  onView,
  onDelete,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  documentType: string;
  previews: string[];
  onView: (index: number) => void;
  onDelete: (index: number) => void;
}) {
  return (
    <Dialog modal={false}  open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="!min-w-[36vw] !w-[96vw] sm:!w-[80vw] lg:!w-[50vw] !p-0 !bg-card max-w-none !max-h-[85vh] overflow-hidden !flex !flex-col">
        <DialogHeader className="w-full border-b border-border !m-0 !p-4 flex flex-row items-center justify-between text-left">
          <DialogTitle>View Documents</DialogTitle>
          <DialogClose asChild>
            <Button type="button" variant="ghost" size="sm" className="h-6 w-6 p-0">
              <X className="h-4 w-4" />
            </Button>
          </DialogClose>
        </DialogHeader>
        <div className="flex-1 overflow-auto p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            {previews.map((url, idx) => (
              <div key={`${url}-${idx}`} className="relative min-w-[9.875rem] rounded-xl border bg-card p-2">
                <img src={url} alt={`${documentType} ${idx + 1}`} className="w-full h-full object-contain" />
                <div className="absolute mx-auto w-[70%] inset-x-1 bottom-3 flex items-center justify-center gap-2 rounded-lg bg-black/60 p-2">
                  <Button type="button" size="sm" variant="ghost" className="text-card" onClick={() => onView(idx)}>
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Separator orientation="vertical" className="h-6 w-[1px] bg-card" />
                  <Button type="button" size="sm" variant="ghost" className="text-card" onClick={() => onDelete(idx)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
            {previews.length === 0 && (
              <div className="text-muted-foreground">No files uploaded for this type yet.</div>
            )}
          </div>
        </div>
        <div className="flex justify-end px-4 pb-3">
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

