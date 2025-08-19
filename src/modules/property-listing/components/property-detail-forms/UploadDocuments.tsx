import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ViewToggle } from "@/modules/property-listing/components/property-detail-forms/components/ViewToggle";
import { DocumentCard } from "@/modules/property-listing/components/property-detail-forms/components/DocumentCard";
import { DocumentsPreviewModal } from "@/modules/property-listing/components/property-detail-forms/components/DocumentsPreviewModal";
import { SingleDocumentViewModal } from "@/modules/property-listing/components/property-detail-forms/components/SingleDocumentViewModal";
import { UploadDropzoneDialog } from "@/modules/property-listing/components/property-detail-forms/components/UploadDropzoneDialog";
import { DocumentListView } from "@/modules/property-listing/components/property-detail-forms/components/DocumentListView";
import type { FileUpload } from "@/modules/property-listing/lib/type";
import { documentTypesWithFiles } from "@/modules/property-listing/lib/data";
import { generatePdfThumbnail } from "@/modules/property-listing/lib/pdfThumb";
import PropertyLocation from "../PropertyLocation";

const uploadSchema = z.object({
  customDocumentName: z.string().optional(),
});

type UploadFormData = z.infer<typeof uploadSchema>;

interface UploadDocumentsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Types are imported from ./components/types

export function UploadDocumentsModal({
  open,
  onOpenChange,
}: UploadDocumentsModalProps) {
  const [viewMode, setViewMode] = useState<"list" | "grid">("grid");
  const [uploadingFiles, setUploadingFiles] = useState<
    Record<string, FileUpload>
  >({});
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [showUploadDialog, setShowUploadDialog] = useState<string | null>(null);
  // store multiple previews per document type
  const [previews, setPreviews] = useState<Record<string, string[]>>({});
  const [previewModalType, setPreviewModalType] = useState<string | null>(null);
  const [fullViewUrl, setFullViewUrl] = useState<string | null>(null);

  const form = useForm<UploadFormData>({
    resolver: zodResolver(uploadSchema),
  });

  const simulateUpload = (documentType: string, file: File) => {
    const uploadId = `${documentType}-${Date.now()}`;

    setUploadingFiles((prev) => ({
      ...prev,
      [uploadId]: {
        file,
        progress: 0,
        status: "uploading",
        id: uploadId,
      },
    }));

    const interval = setInterval(() => {
      setUploadingFiles((prev) => {
        const current = prev[uploadId];
        if (!current) return prev;

        const newProgress = Math.min(
          current.progress + Math.random() * 30,
          100,
        );

        if (newProgress >= 100) {
          clearInterval(interval);
          return {
            ...prev,
            [uploadId]: {
              ...current,
              progress: 100,
              status: "complete",
            },
          };
        }

        return {
          ...prev,
          [uploadId]: {
            ...current,
            progress: newProgress,
          },
        };
      });
    }, 500);
  };

  const handleFileUpload = async (documentType: string, file: File) => {
    simulateUpload(documentType, file);
    // create a preview URL (for images/pdf first page if supported by browser)
    const isImage = file.type.startsWith("image/");
    let thumbUrl = "";
    if (isImage) {
      thumbUrl = URL.createObjectURL(file);
    } else if (file.type === "application/pdf") {
      try {
        thumbUrl = await generatePdfThumbnail(file);
      } catch (err) {
        console.error("Failed generating PDF thumbnail", err);
        thumbUrl = ""; // fallback
      }
    }
    setPreviews((p) => ({
      ...p,
      [documentType]: [...(p[documentType] || []), thumbUrl],
    }));
  };

  const handleSubmit = (data: UploadFormData) => {
    console.log("Uploaded files:", uploadingFiles);
    console.log("Form data:", data);
    onOpenChange(false);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          onPointerDownOutside={(e) => {
            if (showUploadDialog || previewModalType || fullViewUrl)
              e.preventDefault();
          }}
          onInteractOutside={(e) => {
            if (showUploadDialog || previewModalType || fullViewUrl)
              e.preventDefault();
          }}
          onEscapeKeyDown={(e) => {
            if (showUploadDialog || previewModalType || fullViewUrl)
              e.preventDefault();
          }}
          showCloseButton={false}
          className="bg-card !flex max-h-[100dvh] !w-[100vw] max-w-none !flex-col overflow-hidden p-4 sm:!w-[90vw] sm:!max-w-[90vw] sm:p-6 md:max-h-[83vh] md:min-h-[73vh] lg:!w-[50vw]"
        >
          <DialogHeader className="flex-shrink-0">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <DialogTitle className="text-xl font-semibold">
                    {viewMode === "list" ? "Documents" : "Upload Documents"}
                  </DialogTitle>
                  <span className="text-sm text-gray-500">
                    Saved 2 minutes Ago
                  </span>
                </div>
                <PropertyLocation />
              </div>
              <ViewToggle value={viewMode} onChange={setViewMode} />
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto py-4">
            <form
              onSubmit={form.handleSubmit(handleSubmit)}
              className="space-y-6"
            >
              {viewMode === "list" ? (
                <>
                  <DocumentListView
                    items={documentTypesWithFiles}
                    previewsMap={previews}
                    onUpload={(t) => setShowUploadDialog(t)}
                    onPreview={(t) => setPreviewModalType(t)}
                    onDeleteFirst={(t) => {
                      const first = (previews[t] || [])[0];
                      if (first) URL.revokeObjectURL(first);
                      setPreviews((p) => {
                        const remaining = (p[t] || []).slice(1);
                        return { ...p, [t]: remaining };
                      });
                    }}
                  />
                  <div className="flex justify-center rounded-[0.5rem] border-2 border-dashed border-[#D3D3DE]">
                    <Button
                      type="button"
                      variant="ghost"
                      className="text-gray-600"
                      onClick={() => setShowCustomInput(true)}
                    >
                      Custom Documents +
                    </Button>
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {documentTypesWithFiles.map((docType, index) => (
                    <DocumentCard
                      key={`${docType.type}-${index}`}
                      title={docType.type}
                      onUpload={() => setShowUploadDialog(docType.type)}
                      previewUrl={(previews[docType.type] || [])[0]}
                      count={(previews[docType.type] || []).length}
                      onPreview={() => setPreviewModalType(docType.type)}
                      onDelete={() => {
                        const first = (previews[docType.type] || [])[0];
                        if (first) URL.revokeObjectURL(first);
                        setPreviews((p) => {
                          const remaining = (p[docType.type] || []).slice(1);
                          return { ...p, [docType.type]: remaining };
                        });
                      }}
                    />
                  ))}
                  <DocumentCard
                    title="Custom Documents"
                    isCustom
                    onUpload={() => {}}
                    onAddCustom={() => setShowCustomInput(true)}
                  />
                </div>
              )}

              {showCustomInput && (
                <div className="space-y-3 rounded-lg bg-gray-50 p-4">
                  <Label htmlFor="customDocumentName">
                    Custom Document Name
                  </Label>
                  <Input
                    id="customDocumentName"
                    placeholder="Enter document name"
                    {...form.register("customDocumentName")}
                  />
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowCustomInput(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        const customName = form.getValues("customDocumentName");
                        if (customName) {
                          setShowCustomInput(false);
                          form.reset({ customDocumentName: "" });
                        }
                      }}
                    >
                      Add Document
                    </Button>
                  </div>
                </div>
              )}
            </form>
          </div>

          <div className="flex flex-shrink-0 justify-end gap-3">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={form.handleSubmit(handleSubmit)}>Save</Button>
          </div>
        </DialogContent>
      </Dialog>

      {showUploadDialog && (
        <UploadDropzoneDialog
          open={!!showUploadDialog}
          documentType={showUploadDialog}
          onOpenChange={() => setShowUploadDialog(null)}
          onDone={(file) => handleFileUpload(showUploadDialog, file)}
        />
      )}

      {previewModalType && (
        <DocumentsPreviewModal
          open={!!previewModalType}
          onOpenChange={() => setPreviewModalType(null)}
          documentType={previewModalType}
          previews={previews[previewModalType] || []}
          onView={(idx) => {
            const url = (previews[previewModalType] || [])[idx] || null;
            setFullViewUrl(url);
          }}
          onDelete={(idx) => {
            const list = previews[previewModalType] || [];
            const toRemove = list[idx];
            if (toRemove) URL.revokeObjectURL(toRemove);
            const next = [...list];
            next.splice(idx, 1);
            setPreviews((p) => ({ ...p, [previewModalType]: next }));
          }}
        />
      )}

      {fullViewUrl && (
        <SingleDocumentViewModal
          open={!!fullViewUrl}
          onOpenChange={() => setFullViewUrl(null)}
          title={previewModalType || "Document"}
          url={fullViewUrl}
        />
      )}
    </>
  );
}
