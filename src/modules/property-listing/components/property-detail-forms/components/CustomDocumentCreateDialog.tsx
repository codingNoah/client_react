import { useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { appToast } from "@/lib/appToast";
import {
  usePropertyDocumentUploadMutation,
  useGetPropertyDocumentsQuery,
} from "@/redux/api/property/propertyApi";
import type {
  PropertyDocuments,
  customDocuments,
} from "@/redux/api/property/propertyTypes";

const schema = z.object({
  name: z.string().min(2, "Name too short").max(60, "Name too long").trim(),
});

interface CustomDocumentCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  propertyId?: string;
  onCreated?: () => void; // parent can refetch
}

export function CustomDocumentCreateDialog({
  open,
  onOpenChange,
  propertyId,
  onCreated,
}: CustomDocumentCreateDialogProps) {
  const form = useForm<{ name: string }>({
    resolver: zodResolver(schema),
    defaultValues: { name: "" },
  });
  const nameValue = form.watch("name");
  const disabled = !nameValue || form.formState.isSubmitting;

  // Fetch existing custom documents only (skip if closed or no propertyId)
  const { data: docsData, isFetching: loadingExisting } =
    useGetPropertyDocumentsQuery(propertyId || "", {
      skip: !open || !propertyId,
    });

  const existingCustom: customDocuments[] = useMemo(
    () => docsData?.data?.customDocuments || [],
    [docsData],
  );

  const [uploadMutation, { isLoading: saving }] =
    usePropertyDocumentUploadMutation();

  const generateKey = (label: string) => {
    const base = label
      .toLowerCase()
      .replace(/[^a-z0-9\s-_]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 50);
    const rand = crypto.randomUUID().slice(0, 8);
    return `${base}-${rand}`;
  };

  const onSubmit = form.handleSubmit(async ({ name }) => {
    if (!propertyId) return;
    const key = generateKey(name);
    if (existingCustom.some((c) => c.key === key)) {
      appToast.error("Key collision – please try again");
      return;
    }
    try {
      const payload: Partial<PropertyDocuments> = {
        customDocuments: [
          ...existingCustom,
          {
            key,
            label: name,
            docs: [],
          },
        ],
      };
      await uploadMutation({ id: propertyId, data: payload }).unwrap();
      appToast.success("Custom category created");
      form.reset({ name: "" });
      onOpenChange(false);
      onCreated?.();
    } catch (e: any) {
      appToast.error("Failed to create category", {
        description: e?.data?.message || e?.message || "Please try again",
      });
    }
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => !form.formState.isSubmitting && onOpenChange(v)}
    >
      <DialogContent className="bg-card !w-[90vw] max-w-none !p-6 sm:!w-[32rem]">
        <DialogHeader>
          <DialogTitle>Create Custom Document Category</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium" htmlFor="custom-doc-name">
              Category Name
            </label>
            <Input
              id="custom-doc-name"
              placeholder="e.g. Environmental Report"
              {...form.register("name")}
              disabled={saving}
              autoFocus
            />
            {form.formState.errors.name && (
              <p className="text-destructive text-xs">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>
          <div className="text-muted-foreground text-xs">
            A unique key will be generated automatically. You can upload
            documents to this category after creating it.
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={disabled || saving || loadingExisting}
            >
              {saving ? "Creating..." : "Create"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default CustomDocumentCreateDialog;
