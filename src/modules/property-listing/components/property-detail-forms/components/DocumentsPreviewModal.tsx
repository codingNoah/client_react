import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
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
  readOnly = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  documentType: string;
  previews: string[];
  onView: (index: number) => void;
  onDelete: (index: number) => void;
  readOnly?: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="!bg-card !flex !max-h-[85vh] !w-[96vw] max-w-none !min-w-[36vw] !flex-col overflow-hidden !p-0 sm:!w-[80vw] lg:!w-[50vw]"
      >
        <DialogHeader className="border-border !m-0 flex w-full flex-row items-center justify-between border-b !p-4 text-left">
          <DialogTitle>View Documents</DialogTitle>
          <DialogClose asChild>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogClose>
        </DialogHeader>
        <div className="flex-1 overflow-auto p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
            {previews.map((url, idx) => (
              <div
                key={`${url}-${idx}`}
                className="bg-card relative min-w-[9.875rem] rounded-xl border p-2"
              >
                <img
                  src={url}
                  alt={`${documentType} ${idx + 1}`}
                  className="h-full w-full object-contain"
                />
                <div className="absolute inset-x-1 bottom-3 mx-auto flex w-[70%] items-center justify-center gap-2 rounded-lg bg-black/60 p-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="text-card"
                    onClick={() => onView(idx)}
                    title="View"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  {!readOnly && (
                    <>
                      <Separator
                        orientation="vertical"
                        className="bg-card h-6 w-[1px]"
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="text-card"
                        onClick={() => onDelete(idx)}
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))}
            {previews.length === 0 && (
              <div className="text-muted-foreground">
                No files uploaded for this type yet.
              </div>
            )}
          </div>
        </div>
        <div className="flex justify-end px-4 pb-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
