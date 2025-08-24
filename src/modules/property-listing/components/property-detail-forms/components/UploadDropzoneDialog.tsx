import { useRef, useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Upload, FileText, Trash2, X, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useComponentUpload } from "@/lib/upload/useComponentUpload";
import { usePropertyDocumentUploadMutation } from "@/redux/api/property/propertyApi";
import { appToast } from "@/lib/appToast";
import { useApiMutation } from "@/hooks/useApiMutation";
// Accept generic string key (built-in or custom)
import type {
  DocumentStructure,
  PropertyDocuments,
} from "@/redux/api/property/propertyTypes";
import { LoadingButton } from "@/components/shared/LoadingButton";
import { usePropertyDocumentsContext } from "@/modules/property-listing/context/PropertyDocumentsContext";

type UploaderModule =
  | "GENERIC"
  | "PROPERTY_IMAGES"
  | "PROPERTY_DOCUMENT"
  | "PROPERTY_CONTRACT"
  | "USER_PROFILE_PHOTO"
  | "USER_BANNER"
  | "POST_MEDIA"
  | "MESSAGE_ATTACHMENT"
  | "REPORT_EXPORT";

interface UploadDropzoneDialogProps {
  open: boolean;
  documentTypeLabel: string; // Human readable label
  documentTypeKey: string; // allow custom key
  module?: UploaderModule; // Uploader module key
  entityId?: string; // Context entity id
  onOpenChange: (open: boolean) => void;
  onSaved?: (files: { name: string; s3Key: string }[]) => void; // Callback after save
}

export function UploadDropzoneDialog({
  open,
  documentTypeLabel,
  documentTypeKey,
  module = "GENERIC",
  entityId = "temp-entity",
  onOpenChange,
  onSaved,
}: UploadDropzoneDialogProps) {
  const {
    items,
    uploadFileNow,
    cancelFile,
    removeFile,
    reset,
    overallPercent,
  } = useComponentUpload();
  console.log("Items:", items);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

  const [propertyDocumentUpload] = usePropertyDocumentUploadMutation();

  // Access existing property documents so we can append new ones instead of overwriting
  const { categories, customCategories, isCustomCategory } =
    usePropertyDocumentsContext();
  const existingFilesForCategory = useMemo(() => {
    const cat = categories.find((c) => c.key === documentTypeKey);
    if (!cat) return [] as DocumentStructure[];
    return cat.files.map((f) => ({ name: f.name, s3_key: f.s3_key }));
  }, [categories, documentTypeKey]);

  const cleanup = () => {
    reset();
    setSaveError(null);
    setShowDiscardConfirm(false);
    onOpenChange(false);
  };

  const [executePropertyDocumentUpload, { isLoading: saving }] = useApiMutation(
    propertyDocumentUpload,
    {
      onSuccess: () => {
        appToast.success("Documents uploaded successfully");
        // Notify parent with simplified file info
        if (onSaved) {
          const saved = doneFiles.map((f) => ({
            name: f.file.name,
            s3Key: f.result!.s3Key,
          }));
          onSaved(saved);
        }
        cleanup();
      },
      onApiError: (response) => {
        if (response && response.message) {
          appToast.error("Document upload failed", {
            description: response.message || "Please try again later.",
          });
          setSaveError(response.message);
        }
      },
    },
  );

  const hasFiles = items.length > 0;
  const anyUploading = items.some(
    (i) => i.status === "uploading" || i.status === "idle",
  );
  const doneFiles = items.filter((i) => i.status === "done" && i.result?.s3Key);
  const canSave = doneFiles.length > 0 && !anyUploading && !saving;
  const blockClose = hasFiles || anyUploading || saving;

  const handleSelect = (files: File[]) => {
    files.forEach((file) =>
      uploadFileNow({ file, module: module as UploaderModule, entityId }),
    );
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const files = Array.from(e.dataTransfer.files || []);
    if (files.length) handleSelect(files);
  };

  const requestClose = () => {
    if (blockClose) setShowDiscardConfirm(true);
    else onOpenChange(false);
  };

  const interceptOutside = (e: any) => {
    if (blockClose) {
      e.preventDefault();
      setShowDiscardConfirm(true);
    }
  };

  const handleSave = async () => {
    if (!canSave) return;
    setSaveError(null);

    // Merge existing files with new uploaded ones, avoiding duplicates by s3_key
    const newFiles: DocumentStructure[] = doneFiles.map((f) => ({
      name: f.file.name,
      s3_key: f.result!.s3Key,
    }));
    const existingMap = new Map(
      existingFilesForCategory.map((f) => [f.s3_key, f]),
    );
    newFiles.forEach((nf) => existingMap.set(nf.s3_key, nf));
    const mergedFiles: DocumentStructure[] = Array.from(existingMap.values());

    if (isCustomCategory(documentTypeKey)) {
      // Build updated customDocuments array
      const updatedCustom = customCategories.map((c) => {
        if (c.key !== documentTypeKey) {
          return {
            key: c.key,
            label: c.label,
            docs: c.files.map((f) => ({ name: f.name, s3_key: f.s3_key })),
          };
        }
        return {
          key: c.key,
          label: c.label,
          docs: mergedFiles.map((f) => ({ name: f.name, s3_key: f.s3_key })),
        };
      });
      await executePropertyDocumentUpload({
        data: { customDocuments: updatedCustom },
        id: entityId,
      });
    } else {
      const payload: Partial<PropertyDocuments> = {
        [documentTypeKey]: mergedFiles,
      } as Partial<PropertyDocuments>;
      await executePropertyDocumentUpload({
        data: payload,
        id: entityId,
      });
    }
  };

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(v) => (v ? onOpenChange(v) : requestClose())}
      >
        <DialogContent
          showCloseButton={false}
          onPointerDownOutside={interceptOutside}
          onInteractOutside={interceptOutside}
          onEscapeKeyDown={interceptOutside}
          className="bg-card text-card-foreground !flex !max-h-[85vh] min-h-[50vh] !w-[96vw] max-w-none !flex-col p-4 sm:!w-[70vw] sm:p-6 lg:!w-[34vw]"
        >
          <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <DialogTitle className="text-lg font-medium">
              Upload "{documentTypeLabel}"
            </DialogTitle>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={requestClose}
              disabled={saving}
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogHeader>

          {overallPercent > 0 && anyUploading && (
            <div className="bg-muted mb-3 h-2 w-full overflow-hidden rounded">
              <div
                className="bg-primary h-full transition-all"
                style={{ width: `${overallPercent}%` }}
              />
            </div>
          )}

          <div
            className={cn(
              "rounded-lg border-2 border-dashed p-8 text-center transition-all sm:p-10",
              dragActive
                ? "border-blue-400 bg-blue-50"
                : "border-blue-300 bg-blue-50/40",
            )}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <div className="mx-auto mb-4 w-fit rounded-lg bg-blue-200 p-3">
              <Upload className="h-6 w-6 text-blue-600" />
            </div>
            <p className="mb-3 text-gray-600">
              Drag & drop {documentTypeLabel} files here
            </p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => {
                const files = Array.from(e.target.files || []);
                if (files.length) handleSelect(files);
                e.target.value = "";
              }}
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            />
            <Button
              type="button"
              variant="secondary"
              className="bg-blue-200 text-gray-700 hover:bg-blue-300"
              onClick={() => fileInputRef.current?.click()}
              disabled={saving}
            >
              Choose Files
            </Button>
          </div>

          <div className="mt-6 max-h-[400px] flex-1 space-y-3 overflow-auto pr-1">
            {items.map((it) => {
              const uploading = it.status === "uploading";
              const percent =
                it.progress?.percent ?? (it.status === "done" ? 100 : 0);
              return (
                <div
                  key={it.fileId}
                  className={cn(
                    "relative flex flex-col gap-2 overflow-hidden rounded-lg border-2 border-dashed p-3 text-sm",
                    uploading
                      ? "border-blue-400"
                      : it.status === "error"
                        ? "border-destructive"
                        : "border-border",
                  )}
                >
                  {uploading && (
                    <div
                      className="absolute inset-0 bg-blue-200/40 transition-all"
                      style={{
                        width: `${percent}%`,
                        clipPath: `inset(0 ${100 - percent}% 0 0)`,
                      }}
                    />
                  )}
                  <div className="relative z-10 flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={cn(
                          "rounded p-2",
                          it.status === "error"
                            ? "bg-destructive/80"
                            : "bg-blue-500",
                        )}
                      >
                        {" "}
                        <FileText className="h-4 w-4 text-white" />{" "}
                      </div>
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate font-medium">
                          {it.file.name}
                        </span>
                        <span className="text-muted-foreground text-xs capitalize">
                          {it.status}
                          {it.status === "uploading" && it.progress
                            ? ` • ${percent}%`
                            : ""}
                          {it.status === "error" && it.error?.message
                            ? ` • ${it.error.message}`
                            : ""}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {uploading && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="text-muted-foreground hover:text-foreground h-7 w-7 p-0"
                          onClick={() => cancelFile(it.fileId)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                      {it.status !== "uploading" && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="text-muted-foreground hover:text-foreground h-7 w-7 p-0"
                          onClick={() => removeFile(it.fileId)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            {!items.length && (
              <div className="text-muted-foreground text-center text-sm">
                No files selected yet.
              </div>
            )}
          </div>

          {saveError && (
            <div className="border-destructive/40 bg-destructive/10 text-destructive mt-3 flex items-start gap-2 rounded-md border p-3 text-xs">
              <AlertTriangle className="mt-0.5 h-4 w-4" />
              <span>{saveError}</span>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-5">
            <Button
              type="button"
              variant="outline"
              onClick={requestClose}
              disabled={saving}
            >
              Cancel
            </Button>
            <LoadingButton
              type="button"
              variant="default"
              onClick={handleSave}
              disabled={!canSave}
              loadingText="Saving..."
              isLoading={saving}
            >
              Save
            </LoadingButton>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={showDiscardConfirm}
        onOpenChange={(v) => setShowDiscardConfirm(v)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard uploads?</AlertDialogTitle>
            <AlertDialogDescription>
              You have {items.length} file{items.length !== 1 && "s"} not saved
              yet. Discard them?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setShowDiscardConfirm(false)}>
              Keep Editing
            </AlertDialogCancel>
            <AlertDialogAction onClick={cleanup}>Discard</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
