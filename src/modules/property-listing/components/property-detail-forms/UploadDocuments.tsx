import { useEffect, useState } from "react";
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
// (Removed inline custom input UI)
import { ViewToggle } from "@/modules/property-listing/components/property-detail-forms/components/ViewToggle";
import { Skeleton } from "@/components/ui/skeleton";
import { DocumentCard } from "@/modules/property-listing/components/property-detail-forms/components/DocumentCard";
import { DocumentsPreviewModal } from "@/modules/property-listing/components/property-detail-forms/components/DocumentsPreviewModal";
import { SingleDocumentViewModal } from "@/modules/property-listing/components/property-detail-forms/components/SingleDocumentViewModal";
import { UploadDropzoneDialog } from "@/modules/property-listing/components/property-detail-forms/components/UploadDropzoneDialog";
import { CustomDocumentCreateDialog } from "@/modules/property-listing/components/property-detail-forms/components/CustomDocumentCreateDialog";
import { DocumentListView } from "@/modules/property-listing/components/property-detail-forms/components/DocumentListView";
import { documentTypeLabels } from "@/modules/property-listing/lib/type";
import PropertyLocation from "../PropertyLocation";
import { usePropertyData } from "../../context/usePropertyData";
import { usePropertyDocumentsContext } from "../../context/PropertyDocumentsContext";
import { usePropertyDocumentUploadMutation } from "@/redux/api/property/propertyApi";
import { appToast } from "@/lib/appToast";
import { useApiMutation } from "@/hooks/useApiMutation";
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
import { LoadingButton } from "@/components/shared/LoadingButton";
import { useMediaQuery } from "@/hooks/useMediaQuery";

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
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [showCreateCustomDialog, setShowCreateCustomDialog] = useState(false);
  const [showUploadDialog, setShowUploadDialog] = useState<string | null>(null);
  // store multiple previews per document type
  // Legacy local previews state will be phased out; we keep only for custom docs placeholder.
  // Legacy previews removed; context supplies data.
  const [previewModalType, setPreviewModalType] = useState<string | null>(null);
  // Selected file for full single-document view
  const [fullViewFile, setFullViewFile] = useState<any | null>(null);
  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<{
    category: string;
    s3_key: string;
    name?: string;
  } | null>(null);

  const form = useForm<UploadFormData>({
    resolver: zodResolver(uploadSchema),
  });

  const isDesktop = useMediaQuery("(min-width: 1024px)");
  // useEffect(() => {
  //   if (!isDesktop) {
  //     setViewMode("grid");
  //   }
  // }, [isDesktop]);

  const { data: propertyData } = usePropertyData();

  // Legacy simulateUpload removed; uploads now handled inside UploadDropzoneDialog.

  // File upload handling moved into self-contained UploadDropzoneDialog.

  const handleSubmit = (data: UploadFormData) => {
    console.log("Form data:", data);
    onOpenChange(false);
  };

  const {
    startFetching,
    categories: documentCategories,
    refetch,
    loading: docsLoading,
    fetching: docsFetching,
  } = usePropertyDocumentsContext();

  // Build a quick map for counts and primary preview (image only) from context categories
  const categoriesMap = documentCategories.reduce(
    (acc, cat) => {
      acc[cat.key] = cat;
      return acc;
    },
    {} as Record<string, (typeof documentCategories)[number]>,
  );
  console.log("Delete target:", deleteTarget);
  const [propertyDocumentUpload] = usePropertyDocumentUploadMutation();
  const [executePropertyDocumentUpload, { isLoading: updatingDocument }] =
    useApiMutation(propertyDocumentUpload, {
      onSuccess: () => {
        appToast.success("Documents uploaded successfully");
      },
      onApiError: (response) => {
        if (response && response.message) {
          appToast.error("Document upload failed", {
            description: response.message || "Please try again later.",
          });
        }
      },
      onFinally: () => {
        setDeleteTarget(null);
      },
    });

  function handleDelete(categoryKey: string, s3_key: string, name?: string) {
    // Open confirmation dialog instead of immediate deletion
    setDeleteTarget({ category: categoryKey, s3_key, name });
  }

  const { customCategories, isCustomCategory } = usePropertyDocumentsContext();

  function confirmDelete() {
    if (!deleteTarget) return;
    const { category, s3_key } = deleteTarget;
    const catObj = categoriesMap[category];
    if (!catObj) return;
    const remainingFiles = catObj.files
      .filter((f) => f.s3_key !== s3_key)
      .map((f) => ({ name: f.name, s3_key: f.s3_key }));
    if (isCustomCategory(category)) {
      const updatedCustom = customCategories.map((c) =>
        c.key === category
          ? {
              key: c.key,
              label: c.label,
              docs: remainingFiles,
            }
          : {
              key: c.key,
              label: c.label,
              docs: c.files.map((f) => ({ name: f.name, s3_key: f.s3_key })),
            },
      );
      executePropertyDocumentUpload({
        data: { customDocuments: updatedCustom },
        id: propertyData?.propertyID || "",
      });
    } else {
      executePropertyDocumentUpload({
        data: { [category]: remainingFiles },
        id: propertyData?.propertyID || "",
      });
    }
  }
  function cancelDelete() {
    setDeleteTarget(null);
  }

  function handleDeleteFirst(catObj: (typeof documentCategories)[number]) {
    if (!catObj.files.length) return;
    if (catObj.files.length > 1) {
      return setPreviewModalType(catObj.key);
    }
    handleDelete(catObj.key, catObj.files[0].s3_key, catObj.files[0].name);
  }

  console.log("Document categories:", documentCategories);

  useEffect(() => {
    if (open) {
      startFetching();
    }
  }, [open, startFetching]);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          onPointerDownOutside={(e) => {
            if (showUploadDialog || previewModalType || fullViewFile)
              e.preventDefault();
          }}
          onInteractOutside={(e) => {
            if (showUploadDialog || previewModalType || fullViewFile)
              e.preventDefault();
          }}
          onEscapeKeyDown={(e) => {
            if (showUploadDialog || previewModalType || fullViewFile)
              e.preventDefault();
          }}
          showCloseButton={false}
          className="bg-card !flex max-h-[100dvh] !w-[100vw] max-w-none !flex-col overflow-hidden p-4 sm:!w-[90vw] sm:!max-w-[90vw] sm:p-6 md:max-h-[83vh] md:min-h-[73vh] lg:!w-[80vw] 2xl:!w-[60vw]"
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

          <div className="relative flex-1 overflow-y-auto py-4">
            {docsFetching && !docsLoading && (
              <div className="bg-background/40 pointer-events-none absolute inset-0 z-20 flex items-start justify-center backdrop-blur-[2px]">
                <div className="bg-card/90 ring-border mt-8 inline-flex items-center gap-3 rounded-full px-5 py-2 text-sm font-medium shadow-md ring-1">
                  <span className="relative flex h-4 w-4">
                    <span className="bg-primary/30 absolute inline-flex h-full w-full animate-ping rounded-full" />
                    <span className="border-primary relative inline-flex h-4 w-4 animate-spin rounded-full border-2 border-t-transparent" />
                  </span>
                  Syncing documents...
                </div>
              </div>
            )}
            <form
              onSubmit={form.handleSubmit(handleSubmit)}
              className="space-y-6"
            >
              {docsLoading ? (
                viewMode === "list" ? (
                  <div className="space-y-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div
                        key={i}
                        className="grid grid-cols-3 items-center gap-4 rounded-md border p-3"
                      >
                        <Skeleton className="h-4 w-40" />
                        <div className="col-span-2 flex items-center gap-3">
                          <Skeleton className="h-9 w-9 rounded-md" />
                          <Skeleton className="h-6 w-56 rounded-full" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div
                        key={i}
                        className="relative flex h-24 flex-col justify-between rounded-lg border p-4"
                      >
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-10 w-full" />
                      </div>
                    ))}
                  </div>
                )
              ) : viewMode === "list" ? (
                <>
                  <DocumentListView
                    categories={documentCategories.map((c) => {
                      const first: any = c.files[0];
                      const previewUrl =
                        first?.thumbnailUrl || first?.url || first?.previewUrl;
                      return {
                        key: c.key,
                        label: c.label,
                        count: c.count,
                        previewUrl,
                        isCustom: c.isCustom,
                      };
                    })}
                    onUpload={(t) => setShowUploadDialog(t)}
                    onPreview={(t) => setPreviewModalType(t)}
                    onDeleteFirst={(t) => {
                      const catObj = documentCategories.find(
                        (c) => c.key === t,
                      );
                      if (catObj) handleDeleteFirst(catObj);
                    }}
                  />
                  <div className="flex justify-center rounded-[0.5rem] border-2 border-dashed border-[#D3D3DE]">
                    <Button
                      type="button"
                      variant="ghost"
                      className="text-gray-600"
                      onClick={() => setShowCreateCustomDialog(true)}
                    >
                      + Add Custom Category
                    </Button>
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {documentCategories.map((cat) => {
                    const first: any = cat.files[0];
                    const preview =
                      first?.thumbnailUrl || first?.url || first?.previewUrl;
                    return (
                      <DocumentCard
                        key={cat.key}
                        title={cat.label}
                        onUpload={() => setShowUploadDialog(cat.key)}
                        previewUrl={preview || null}
                        count={cat.count}
                        onPreview={() => setPreviewModalType(cat.key)}
                        onDelete={() => {
                          handleDeleteFirst(cat);
                        }}
                      />
                    );
                  })}
                  <DocumentCard
                    title="Custom Documents"
                    isCustom
                    onUpload={() => setShowCreateCustomDialog(true)}
                    onAddCustom={() => setShowCreateCustomDialog(true)}
                  />
                </div>
              )}

              {/* Inline custom input removed in favor of modal */}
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
          documentTypeLabel={
            categoriesMap[showUploadDialog]?.label ||
            documentTypeLabels[
              showUploadDialog as keyof typeof documentTypeLabels
            ] ||
            "Documents"
          }
          documentTypeKey={showUploadDialog}
          onOpenChange={() => setShowUploadDialog(null)}
          entityId={propertyData?.propertyID}
          module="PROPERTY_DOCUMENT"
          onSaved={() => {
            // After upload success, refetch to get updated documents
            refetch();
          }}
        />
      )}

      {previewModalType && (
        <DocumentsPreviewModal
          open={!!previewModalType}
          onOpenChange={() => setPreviewModalType(null)}
          documentType={
            categoriesMap[previewModalType]?.label ||
            documentTypeLabels[
              previewModalType as keyof typeof documentTypeLabels
            ] ||
            "Documents"
          }
          previews={
            categoriesMap[previewModalType]?.files.map(
              (f: any) => f.thumbnailUrl || f.url || f.previewUrl || "",
            ) || []
          }
          onView={(idx) => {
            const file = categoriesMap[previewModalType]?.files[idx];
            if (file) setFullViewFile(file);
          }}
          onDelete={(idx) => {
            const file = categoriesMap[previewModalType]?.files[idx];
            if (file) handleDelete(previewModalType, file.s3_key, file.name);
          }}
        />
      )}

      {fullViewFile && (
        <SingleDocumentViewModal
          open={!!fullViewFile}
          onOpenChange={() => setFullViewFile(null)}
          title={
            (previewModalType &&
              (categoriesMap[previewModalType]?.label as string | undefined)) ||
            "Document"
          }
          file={fullViewFile}
        />
      )}

      {/* Create custom document category dialog */}
      <CustomDocumentCreateDialog
        open={showCreateCustomDialog}
        onOpenChange={(v) => setShowCreateCustomDialog(v)}
        propertyId={propertyData?.propertyID}
        onCreated={() => {
          // After creation, refetch to show new custom category
          refetch();
        }}
      />

      {/* Delete confirmation dialog */}
      <AlertDialog open={!!deleteTarget || updatingDocument}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete document?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget?.name ? (
                <span>
                  Are you sure you want to delete{" "}
                  <strong>{deleteTarget.name}</strong>? This action cannot be
                  undone.
                </span>
              ) : (
                "Are you sure you want to delete this document? This action cannot be undone."
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={updatingDocument}
              onClick={cancelDelete}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction asChild disabled={updatingDocument}>
              <LoadingButton
                isLoading={updatingDocument}
                loadingText="Deleting"
                onClick={confirmDelete}
                variant="destructive"
              >
                Delete
              </LoadingButton>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
