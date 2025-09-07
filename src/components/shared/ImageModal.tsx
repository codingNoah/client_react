import React, { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Edit,
  Trash2,
  Replace,
  UploadCloud,
  Undo2,
  Save,
  Loader2,
} from "lucide-react";
import GlobalImageEditor from "./ImageEditor";
import { useGetObjectMutation } from "@/redux/api/media/mediaApi";
import { useComponentUpload } from "@/lib/upload/useComponentUpload";
import { cn } from "@/lib/utils";

/**
 * Props for the ImageModal component.
 */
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

interface ImageModalProps {
  children: React.ReactNode; // trigger
  title: string;
  /** Existing persisted image S3 key (if any). */
  s3Key?: string | null;
  /** Upload module key (e.g. USER_PROFILE_PHOTO, USER_BANNER). */
  module: UploaderModule;
  /** Entity id the file belongs to (user id, property id, etc.). */
  entityId: string;
  /** Called after a successful Save with the new S3 key. */
  onSave: (newS3Key: string) => Promise<void> | void;
  /** Called when user deletes the existing image (before local state clears). */
  onDelete: () => Promise<void> | void;
  editorConfig?: {
    aspectRatio?: number | "free" | null;
    allowedTabs?: string[];
  };
  /** Auto close modal after successful save/delete (default true). */
  autoCloseOnCommit?: boolean;
  /** Optional className passthrough for dialog content */
  contentClassName?: string;
}

export function ImageModal({
  children,
  title,
  s3Key,
  module,
  entityId,
  onSave,
  onDelete,
  editorConfig = { aspectRatio: "free" },
  autoCloseOnCommit = true,
  contentClassName,
}: ImageModalProps) {
  /* Modal open */
  const [isOpen, setIsOpen] = useState(false);

  /* Remote (persisted) image meta */
  const [previewUrl, setPreviewUrl] = useState<string | null>(null); // what we show when no local edits
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null); // original quality for editing
  const [fetchingRemote, setFetchingRemote] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  /* Local working copy state */
  const [workingImageSrc, setWorkingImageSrc] = useState<string | null>(null); // may be previewUrl OR objectURL OR dataURL
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [editedDataUrl, setEditedDataUrl] = useState<string | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  /* Upload handling */
  const {
    uploadFileNow,
    items: uploadItems,
    reset: resetUploads,
  } = useComponentUpload();
  const [activeUploadId, setActiveUploadId] = useState<string | null>(null);
  const uploadItem = uploadItems.find((i) => i.fileId === activeUploadId);
  // Track the file we just initiated upload for so we can map to item once it appears in list
  const pendingUploadFileRef = useRef<File | null>(null);

  /* Mutations */
  const [getObject] = useGetObjectMutation();

  /* Helpers */
  const dataURLToFile = useCallback((dataUrl: string, filename: string) => {
    const arr = dataUrl.split(",");
    const mimeMatch = arr[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : "image/png";
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) u8arr[n] = bstr.charCodeAt(n);
    return new File([u8arr], filename, { type: mime });
  }, []);

  const revokeObjectUrl = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  };

  const clearLocalChanges = () => {
    revokeObjectUrl();
    setPendingFile(null);
    setEditedDataUrl(null);
    setWorkingImageSrc(previewUrl);
    setActiveUploadId(null);
    resetUploads();
  };

  const unsavedChanges =
    !!pendingFile ||
    !!editedDataUrl ||
    (workingImageSrc && workingImageSrc !== previewUrl);

  /* Fetch remote preview/download when s3Key changes */
  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      if (!s3Key) {
        setPreviewUrl(null);
        setDownloadUrl(null);
        setWorkingImageSrc(null);
        return;
      }
      setFetchingRemote(true);
      setFetchError(null);
      try {
        const resp: any = await getObject({ s3_key: s3Key }).unwrap();
        if (cancelled) return;
        const data = resp?.data || resp; // depending on ApiResponse wrapper
        setPreviewUrl(data.preview_url || null);
        setDownloadUrl(data.download_url || data.preview_url || null);
        // Only override working image if no unsaved local edits OR previous s3Key changed entirely
        setWorkingImageSrc((curr) =>
          curr && unsavedChanges ? curr : data.preview_url || null,
        );
      } catch (e: any) {
        if (!cancelled) setFetchError(e?.message || "Failed to load image");
      } finally {
        if (!cancelled) setFetchingRemote(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s3Key]);

  /* Clean up object URL on unmount */
  useEffect(() => () => revokeObjectUrl(), []);

  const handleFileSelect = (file: File) => {
    revokeObjectUrl();
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setWorkingImageSrc(url);
    setPendingFile(file);
    setEditedDataUrl(null); // discard previous edit if any
  };

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
      e.target.value = ""; // reset for re-select same file case
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => e.preventDefault();

  // Download URL refresh handled lazily via fetch effect when s3Key changes; if expiry logic needed inside editor, implement callback later.

  const handleEditSave = (dataUrl: string) => {
    setEditedDataUrl(dataUrl);
    setWorkingImageSrc(dataUrl);
    setPendingFile(null); // prefer edited version
  };

  // NOTE: Editing flow handled by wrapping Edit button with GlobalImageEditor.

  const performSave = async () => {
    if (!unsavedChanges || uploadItem?.status === "uploading") return;
    try {
      let file: File | null = pendingFile;
      if (!file && editedDataUrl) {
        file = dataURLToFile(editedDataUrl, `image-${Date.now()}.png`);
      }
      if (!file) return; // nothing to upload
      // remember file reference; upload hook pushes item async
      pendingUploadFileRef.current = file;
      uploadFileNow({ file, module, entityId });
    } catch (e) {
      // surface via simple console; UI error displayed from uploadItem.error
      console.error(e);
    }
  };

  // After upload starts, associate file -> upload item id
  useEffect(() => {
    if (!pendingUploadFileRef.current) return;
    const found = uploadItems.find(
      (it) => it.file === pendingUploadFileRef.current,
    );
    if (found) {
      setActiveUploadId(found.fileId);
      pendingUploadFileRef.current = null;
    }
  }, [uploadItems]);

  /* Watch upload completion */
  useEffect(() => {
    if (!uploadItem) return;
    if (uploadItem.status === "done" && uploadItem.result?.s3Key) {
      const newKey = uploadItem.result.s3Key;
      (async () => {
        // Clear local edit state now that external source of truth will update
        setPendingFile(null);
        setEditedDataUrl(null);
        setActiveUploadId(null);
        await onSave(newKey);
        if (autoCloseOnCommit) setIsOpen(false);
      })();
    }
  }, [uploadItem, onSave, autoCloseOnCommit]);

  const handleDelete = async () => {
    await onDelete();
    revokeObjectUrl();
    setPendingFile(null);
    setEditedDataUrl(null);
    setWorkingImageSrc(null);
    setPreviewUrl(null);
    if (autoCloseOnCommit) setIsOpen(false);
  };

  const handleCancel = () => {
    clearLocalChanges();
  };

  const uploading = uploadItem?.status === "uploading";
  const uploadError =
    uploadItem?.status === "error" ? uploadItem.error?.message : null;
  const uploadPercent = uploadItem?.progress?.percent || (uploading ? 0 : 0);

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(o) => (o ? setIsOpen(true) : setIsOpen(false))}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent
        className={cn(
          "bg-background text-foreground sm:max-w-[550px] lg:max-w-4xl",
          contentClassName,
        )}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        <div className="mt-4 space-y-4">
          {/* Image Area */}
          {workingImageSrc ? (
            <div>
              <div
                className={cn(
                  "bg-muted relative flex min-h-[300px] items-center justify-center rounded-md p-4",
                  uploading && "opacity-70",
                )}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
              >
                <img
                  src={workingImageSrc}
                  alt="Selected"
                  className="max-h-[400px] max-w-full rounded-md object-contain"
                />
                {uploading && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center rounded-md bg-black/40 text-white">
                    <Loader2 className="mb-2 h-8 w-8 animate-spin" />
                    <div className="text-xs font-medium tracking-wide">
                      Uploading {uploadPercent}%
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-3">
                  <GlobalImageEditor
                    imageSrc={
                      unsavedChanges
                        ? workingImageSrc || ""
                        : downloadUrl || workingImageSrc || "/placeholder.svg"
                    }
                    onSave={handleEditSave}
                    config={editorConfig}
                  >
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={uploading}
                    >
                      <Edit className="mr-2 h-4 w-4" /> Edit
                    </Button>
                  </GlobalImageEditor>
                  {!unsavedChanges && (
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      disabled={uploading}
                    >
                      <Label className="flex cursor-pointer items-center">
                        <Replace className="mr-2 h-4 w-4" />
                        Change
                        <Input
                          type="file"
                          onChange={onInputChange}
                          className="hidden"
                          accept="image/*"
                        />
                      </Label>
                    </Button>
                  )}
                  {unsavedChanges && (
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      disabled={uploading}
                    >
                      <Label className="flex cursor-pointer items-center">
                        <Replace className="mr-2 h-4 w-4" />
                        Replace
                        <Input
                          type="file"
                          onChange={onInputChange}
                          className="hidden"
                          accept="image/*"
                        />
                      </Label>
                    </Button>
                  )}
                </div>
                <div className="flex gap-3">
                  {unsavedChanges ? (
                    <>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={handleCancel}
                        disabled={uploading}
                      >
                        <Undo2 className="mr-1.5 h-4 w-4" /> Cancel
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={performSave}
                        disabled={uploading}
                      >
                        {uploading ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                            Saving
                          </>
                        ) : (
                          <>
                            <Save className="mr-2 h-4 w-4" /> Save
                          </>
                        )}
                      </Button>
                    </>
                  ) : (
                    !!s3Key && (
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        onClick={handleDelete}
                        disabled={uploading}
                      >
                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                      </Button>
                    )
                  )}
                </div>
              </div>
              {(uploadError || fetchError) && (
                <div className="border-destructive/40 bg-destructive/10 text-destructive mt-4 rounded-md border p-3 text-xs">
                  {uploadError || fetchError}
                </div>
              )}
            </div>
          ) : (
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              className="border-muted-foreground/40 bg-muted/40 flex min-h-[300px] flex-col items-center justify-center rounded-lg border-2 border-dashed p-10 text-center"
            >
              <UploadCloud className="text-muted-foreground mb-4 h-12 w-12" />
              {fetchingRemote ? (
                <div className="text-muted-foreground flex items-center gap-2 text-sm">
                  <Loader2 className="h-4 w-4 animate-spin" /> Loading image...
                </div>
              ) : (
                <>
                  <p className="text-muted-foreground mb-2">
                    Drag and drop your image here
                  </p>
                  <p className="text-muted-foreground mb-4">or</p>
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    disabled={uploading}
                  >
                    <Label className="flex cursor-pointer items-center">
                      Select an image
                      <Input
                        type="file"
                        id="file-upload"
                        className="hidden"
                        onChange={onInputChange}
                        accept="image/*"
                      />
                    </Label>
                  </Button>
                </>
              )}
              {fetchError && (
                <div className="text-destructive mt-4 text-xs">
                  {fetchError}
                </div>
              )}
              {unsavedChanges && (
                <div className="mt-4 flex gap-3">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleCancel}
                  >
                    <Undo2 className="mr-1.5 h-4 w-4" /> Cancel
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={performSave}
                    disabled={uploading}
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" /> Save
                      </>
                    )}
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
