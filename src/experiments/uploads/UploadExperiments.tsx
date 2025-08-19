import React, { useState } from "react";
import { uploadFile, uploadFiles, isAllowedMimeType } from "@/lib/upload";
import { useComponentUpload } from "@/lib/upload/useComponentUpload";
import type { UploadProgress, UploadResult } from "@/lib/upload";

// Simple utility display component
const Section: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <div className="bg-background space-y-3 rounded-md border p-4">
    <h3 className="text-primary text-sm font-semibold tracking-wide">
      {title}
    </h3>
    {children}
  </div>
);

interface BatchFileState {
  name: string;
  percent: number;
  status: string;
}
interface PreviewItem {
  id: string;
  url: string;
  status: string;
  percent: number;
  key?: string;
}

export const UploadExperiments: React.FC<{ entityId?: string }> = ({
  entityId = "demo-entity",
}) => {
  // 1. Single immediate upload state
  const [singleProgress, setSingleProgress] = useState(0);
  const [singleStatus, setSingleStatus] = useState<
    "idle" | "uploading" | "done" | "error"
  >("idle");
  const [singleResult, setSingleResult] = useState<any>(null);
  const [singleError, setSingleError] = useState<string | null>(null);

  // 2. Batch upload state
  const [batchFiles, setBatchFiles] = useState<Record<string, BatchFileState>>(
    {},
  );
  const [batchOverall, setBatchOverall] = useState(0);
  const [batchResults, setBatchResults] = useState<UploadResult[]>([]);
  const [batchErrors, setBatchErrors] = useState<any[]>([]);

  // 3. Component-scoped queued uploads hook
  const componentUpload = useComponentUpload();

  // 4. Local preview examples
  const [previews, setPreviews] = useState<PreviewItem[]>([]);

  const handleSingleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSingleProgress(0);
    setSingleStatus("uploading");
    setSingleError(null);
    if (!isAllowedMimeType(file)) {
      setSingleStatus("error");
      setSingleError("Disallowed type");
      return;
    }
    const controller = uploadFile({
      file,
      module: "USER_PROFILE_PHOTO",
      entityId,
      onProgress: (p: UploadProgress) => setSingleProgress(p.percent),
      context: { demo: "single" },
    });
    controller.promise
      .then((res) => {
        setSingleResult(res);
        setSingleStatus("done");
      })
      .catch((err) => {
        setSingleStatus("error");
        setSingleError(err?.message || "Upload failed");
      });
  };

  const handleBatchSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setBatchFiles({});
    setBatchOverall(0);
    setBatchResults([]);
    setBatchErrors([]);
    const inits = files.map((f) => ({
      file: f,
      module: "PROPERTY_IMAGES" as const,
      entityId,
      onProgress: (p: UploadProgress) => {
        setBatchFiles((prev) => ({
          ...prev,
          [p.fileId]: { name: f.name, percent: p.percent, status: p.stage },
        }));
      },
    }));
    const batch = uploadFiles(inits, { concurrency: 3 });
    batch.on("file_done", (res) => setBatchResults((r) => [...r, res]));
    batch.on("file_error", (err) => setBatchErrors((er) => [...er, err]));
    batch.on("progress", (agg) => setBatchOverall(agg.percent));
  };

  const handleQueuedSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    componentUpload.addFiles({
      files,
      module: "PROPERTY_DOCUMENT",
      entityId,
    });
  };

  const handlePreviewSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      const tempId = (crypto as any).randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const url = URL.createObjectURL(file);
      setPreviews((prev) => [
        ...prev,
        { id: tempId, url, status: "uploading", percent: 0 },
      ]);
      const controller = uploadFile({
        file,
        module: "POST_MEDIA",
        entityId,
        onProgress: (p: UploadProgress) =>
          setPreviews((prev) =>
            prev.map((x: PreviewItem) =>
              x.id === tempId ? { ...x, percent: p.percent } : x,
            ),
          ),
      });
      controller.promise
        .then((res: UploadResult) => {
          setPreviews((prev) =>
            prev.map((x: PreviewItem) =>
              x.id === tempId
                ? { ...x, status: "done", percent: 100, key: res.s3Key }
                : x,
            ),
          );
        })
        .catch((_err: any) => {
          setPreviews((prev) =>
            prev.map((x: PreviewItem) =>
              x.id === tempId ? { ...x, status: "error" } : x,
            ),
          );
        });
    });
  };

  return (
    <div className="space-y-8">
      <h2 className="text-lg font-bold">Upload Experiments</h2>

      <Section title="1. Single Immediate Upload (Avatar Style)">
        <input type="file" accept="image/*" onChange={handleSingleSelect} />
        <div className="mt-2 text-xs">
          Status: {singleStatus} {singleProgress.toFixed(1)}%
        </div>
        <div className="bg-muted h-2 overflow-hidden rounded">
          <div
            className="h-full bg-blue-500 transition-all"
            style={{ width: `${singleProgress}%` }}
          />
        </div>
        {singleStatus === "done" && singleResult && (
          <div className="mt-1 text-xs">Key: {singleResult.s3Key}</div>
        )}
        {singleStatus === "error" && (
          <div className="text-xs text-red-500">{singleError}</div>
        )}
      </Section>

      <Section title="2. Batch Upload (Property Images) With Concurrency">
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={handleBatchSelect}
        />
        <div className="mt-2 text-xs">Overall: {batchOverall.toFixed(1)}%</div>
        <div className="mt-2 space-y-1">
          {Object.entries(batchFiles).map(([id, f]) => (
            <div key={id} className="flex items-center gap-2 text-[11px]">
              <span className="w-40 truncate">{f.name}</span>
              <div className="bg-muted h-1 flex-1 rounded">
                <div
                  className="h-full bg-green-500"
                  style={{ width: `${f.percent}%` }}
                />
              </div>
              <span>{f.status}</span>
            </div>
          ))}
        </div>
        {batchResults.length > 0 && (
          <div className="mt-2 text-[11px]">Done: {batchResults.length}</div>
        )}
        {batchErrors.length > 0 && (
          <div className="text-[11px] text-red-500">
            Errors: {batchErrors.length}
          </div>
        )}
      </Section>

      <Section title="3. Queued Uploads (Manual Start)">
        <input type="file" multiple onChange={handleQueuedSelect} />
        <div className="mt-2 flex gap-2">
          <button
            className="bg-primary text-primary-foreground rounded px-2 py-1 text-xs"
            onClick={componentUpload.startAll}
            disabled={!componentUpload.items.some((i) => i.status === "idle")}
          >
            Start All
          </button>
          <button
            className="bg-secondary rounded px-2 py-1 text-xs"
            onClick={componentUpload.reset}
          >
            Reset
          </button>
        </div>
        <ul className="mt-3 space-y-1 text-[11px]">
          {componentUpload.items.map((it) => (
            <li
              key={it.fileId}
              className="flex items-center gap-2 rounded border px-2 py-1"
            >
              <span className="w-36 truncate">{it.file.name}</span>
              <div className="bg-muted h-1 flex-1 rounded">
                <div
                  className="h-full bg-indigo-500"
                  style={{ width: `${it.progress?.percent || 0}%` }}
                />
              </div>
              <span>{it.status}</span>
              {it.status === "idle" && (
                <button
                  className="underline"
                  onClick={() => componentUpload.startFile(it.fileId)}
                >
                  Start
                </button>
              )}
              {it.status === "uploading" && (
                <button
                  className="underline"
                  onClick={() => componentUpload.cancelFile(it.fileId)}
                >
                  Cancel
                </button>
              )}
              {["done", "error", "cancelled"].includes(it.status) && (
                <button
                  className="underline"
                  onClick={() => componentUpload.removeFile(it.fileId)}
                >
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
        <div className="mt-1 text-[11px]">
          Overall: {componentUpload.overallPercent}%
        </div>
      </Section>

      <Section title="4. Local Preview + Upload (Optimistic UI)">
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={handlePreviewSelect}
        />
        <div className="mt-3 grid grid-cols-4 gap-3">
          {previews.map((p) => (
            <div key={p.id} className="relative overflow-hidden rounded border">
              <img
                src={p.url}
                alt="preview"
                className="h-24 w-full object-cover"
              />
              <div className="absolute right-0 bottom-0 left-0 flex justify-between bg-black/50 px-1 text-[10px] text-white">
                <span>{p.status}</span>
                <span>{p.percent.toFixed(0)}%</span>
              </div>
              {p.status === "done" && (
                <div className="absolute top-1 left-1 rounded bg-green-600 px-1 text-[10px] text-white">
                  OK
                </div>
              )}
              {p.status === "error" && (
                <div className="absolute top-1 left-1 rounded bg-red-600 px-1 text-[10px] text-white">
                  ERR
                </div>
              )}
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
};

export default UploadExperiments;
