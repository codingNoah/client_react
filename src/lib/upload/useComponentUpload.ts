import { useMemo, useRef, useState, useCallback } from "react";
import { uploadFile } from "./uploader";
import type {
  UploadInit,
  UploadResult,
  UploadProgress,
  UploadErrorKind,
  BatchOptions,
} from "./types";

/**
 * =============================================================================
 * USE COMPONENT UPLOAD – CONSUMER USAGE MANUAL (HOW TO USE IT)
 * =============================================================================
 * This section is a practical guide for developers integrating this hook.
 * It focuses on WHAT to call & WHEN – not internal mechanics.
 *
 * 1. PREREQUISITES
 *    - Call `configureUploader({...})` ONCE at app startup (already done in main.tsx).
 *    - Always provide: `module` (upload domain) and `entityId` (what the file belongs to).
 *    - Ensure auth token present if presign endpoint requires it.
 *    - Pre-process (compress/resize) BEFORE passing File if needed; hook does not transform.
 *
 * 2. GET THE HOOK
 *    const up = useComponentUpload();
 *
 * 3. PUBLIC API (up.*)
 *    - items: Array of entries { fileId, file, status, progress, result, error, cancel() }
 *    - addFiles({ files, module, entityId }): Queue files (status = 'idle')
 *    - startAll(): Start all idle files
 *    - startFile(fileId): Start just one idle file
 *    - uploadFileNow(init): Start single immediately (skip queue)
 *    - batchUploadNow(inits): Start many immediately (no concurrency limiting)
 *    - cancelFile(fileId): Cancel one in-flight upload
 *    - cancelAll(): Cancel all uploading/idle (done & error are left untouched)
 *    - removeFile(fileId): Remove a finished/failed/cancelled entry from UI
 *    - reset(): Clear EVERYTHING (use on modal close or context change)
 *    - overallPercent: Average percent of all started uploads (0 if none started)
 *    - activeCount: Count of items with status 'idle' or 'uploading'
 *    - hasError: Boolean – any item ended in error?
 *
 * 4. STATUS MEANINGS
 *    idle       – Added, not started yet
 *    uploading  – In progress
 *    done       – Success (see result.s3Key / result.url)
 *    error      – Failed (see error.message)
 *    cancelled  – User or external cancel
 *
 * 5. COMMON PATTERNS
 *    A) Queue → Start Later:
 *       up.addFiles({ files, module: 'PROPERTY_IMAGES', entityId })
 *       show list (idle) → user clicks 'Upload All' → up.startAll()
 *
 *    B) Immediate Single:
 *       up.uploadFileNow({ file, module: 'USER_PROFILE_PHOTO', entityId: userId })
 *
 *    C) Individual Start Buttons:
 *       For each idle item render: <button onClick={() => up.startFile(it.fileId)}>Start</button>
 *
 *    D) Immediate Batch:
 *       up.batchUploadNow(files.map(f => ({ file: f, module: 'DOCS', entityId: dealId })))
 *
 * 6. CHOOSING WHICH FUNCTION
 *    - Need queue UX → addFiles + startAll/startFile
 *    - Fire instantly (one) → uploadFileNow
 *    - Fire instantly (many) → batchUploadNow
 *    - User abort one → cancelFile
 *    - Abort everything → cancelAll
 *    - Remove row after done/error/cancel → removeFile
 *    - Clear entire session → reset
 *
 * 7. RESULTS
 *    After status === 'done': item.result.s3Key is the canonical stored key.
 *    If `buildPublicUrl` was configured: item.result.url may be populated.
 *
 * 8. ERROR SURFACING
 *    Watch for items with status 'error' & display item.error?.message (toast/snackbar).
 *
 * 9. CLEANUP STRATEGY
 *    - Use reset() when closing a modal but component instance stays mounted.
 *    - Use removeFile() to let the user dismiss individual completed entries.
 *
 * 10. ID SWAP NOTE
 *    Queued items get a temporary fileId that is replaced once started. Do NOT
 *    persist pre-start IDs externally. Always read from the current `items` array.
 *
 * 11. PREVIEWS
 *    If you create object URLs: URL.createObjectURL(file) at add time, remember to
 *    revoke them on remove/reset: URL.revokeObjectURL(...). The hook does not manage this.
 *
 * 12. AGGREGATE PROGRESS BAR
 *    Use overallPercent. If no started uploads → 0.
 *
 * 13. VALIDATION FAILURES
 *    Mime/size validation occurs when starting (not at add). A failed start will
 *    mark the item as error (or throw if you wrap start logic). Surface the message.
 *
 * 14. TROUBLESHOOT QUICK TABLE
 *    - "Uploader not configured" → ensure configureUploader() executed before render.
 *    - All errors early → presign failing / auth issue.
 *    - Progress stuck → network / CORS / expired presigned URL.
 *    - result.url undefined → supply buildPublicUrl in configureUploader.
 *
 * 15. MINIMAL TEMPLATE
 *    const up = useComponentUpload();
 *    <input multiple type="file" onChange={e => up.addFiles({ files: [...e.target.files||[]], module: 'PROPERTY_IMAGES', entityId })} />
 *    <button onClick={up.startAll}>Upload All</button>
 *    {up.items.map(i => <div key={i.fileId}>{i.file.name} {i.status} {i.progress?.percent||0}%</div>)}
 *
 * 16. DO / DON'T
 *    DO: reset on context change; surface errors; track done items; control removal.
 *    DON'T: rely on pre-start fileIds; expect auto-retry; forget to remove stale items.
 *
 * 17. EXTENSIONS (FUTURE)
 *    Possible add-ons: concurrency limiter, retry logic, global aggregation layer, pause/resume.
 *
 * Keep this manual focused: it’s intentionally free from internal implementation details.
 */

/**
 * Public representation of a single file's upload state for consumption in UI.
 */
export interface ComponentUploadItem {
  fileId: string;
  file: File;
  module: string;
  entityId: string;
  progress: UploadProgress | null;
  status: "idle" | "uploading" | "done" | "error" | "cancelled";
  result?: UploadResult;
  error?: {
    kind: UploadErrorKind | "UNKNOWN";
    message: string;
  } | null;
  cancel: () => void;
}

/**
 * The full API returned by `useComponentUpload`.
 */
export interface UseComponentUploadReturn {
  items: ComponentUploadItem[];
  addFiles: (base: Omit<UploadInit, "file"> & { files: File[] }) => void;
  startAll: () => void; // start all idle
  startFile: (fileId: string) => void; // if you added but not started
  cancelFile: (fileId: string) => void;
  cancelAll: () => void;
  removeFile: (fileId: string) => void; // remove from list (after complete or error)
  reset: () => void;
  overallPercent: number;
  activeCount: number;
  hasError: boolean;
  uploadFileNow: (init: UploadInit) => string; // returns new upload fileId
  batchUploadNow: (inits: UploadInit[], opts?: BatchOptions) => void; // convenience immediate multi start
}

/** Internal extension adding controller + deferred init */
interface InternalItem extends ComponentUploadItem {
  controller?: ReturnType<typeof uploadFile>;
  queuedInit?: UploadInit; // stored if added but not started yet
}

/**
 * useComponentUpload
 * Hook entry point. See top-level file comment for detailed behavior.
 */
/**
 * High-level per-component upload management hook.
 *
 * PURPOSE
 * --------
 * Provides an isolated upload manager for a single UI surface (component, page, modal)
 * without exposing / depending on global app-wide upload state. Each instance maintains
 * its own list of pending + active uploads and exposes fine-grained controls:
 *  - Queue files first (idle) then start all or individually
 *  - Immediate single-file start convenience (`uploadFileNow`)
 *  - Batch convenience that internally just iterates single starts (`batchUploadNow`)
 *  - Real-time per-file progress, status, errors, cancellation
 *  - Aggregate overallPercent + activeCount for UI bars or counters
 *  - Ability to remove finished / failed entries and reset the whole collection
 *
 * DESIGN CHOICES
 * --------------
 * 1. The hook does NOT implement concurrency throttling itself; rely on the underlying
 *    `uploadFile` (single) or you can introduce a strategy here later.
 * 2. For queued (idle) items we generate a temporary UUID `fileId` until start; once started
 *    the controller's actual `fileId` replaces it (the controller uses an internal generator).
 * 3. Each upload attaches event listeners for: progress, done, error, cancelled.
 * 4. We store an optional `queuedInit` to defer instantiation until `startFile` / `startAll`.
 * 5. We intentionally avoid deep cloning file objects; File references are stable.
 * 6. External cancellation => always marks status "cancelled" (retained in list until removed).
 *
 * RETURNED STATUS VALUES
 * ----------------------
 * idle       - Added but not started; has a queuedInit
 * uploading  - Active in-flight upload
 * done       - Completed successfully (has `result` with `s3Key` etc.)
 * error      - Terminal failure (see `error.kind` and message)
 * cancelled  - User cancelled before completion
 *
 * COMPONENT SIDE LIFECYCLE (Typical)
 * ----------------------------------
 * 1. User selects files -> call addFiles({ files, module, entityId })
 * 2. Show list with status=idle; user can remove or start
 * 3. User clicks "Upload All" -> startAll()
 * 4. Progress updates -> items[].progress.percent
 * 5. After finish -> items with status done can persist keys (items[i].result.s3Key)
 * 6. Optional: remove or reset
 *
 * EXAMPLES
 * --------
 * Simple queued usage:
 *   const {
 *     items, addFiles, startAll, overallPercent
 *   } = useComponentUpload();
 *
 *   <input type="file" multiple onChange={e => addFiles({
 *     files: Array.from(e.target.files||[]),
 *     module: "PROPERTY_IMAGES",
 *     entityId: propertyId,
 *   })} />
 *   <button onClick={startAll}>Upload All</button>
 *   {items.map(it => <div key={it.fileId}>{it.file.name} {it.status} {it.progress?.percent}</div>)}
 *
 * Immediate single upload:
 *   uploadFileNow({ file, module: "USER_PROFILE_PHOTO", entityId: userId })
 *
 * Filtering successful uploads after completion:
 *   const completedKeys = items
 *     .filter(i => i.status === 'done' && i.result)
 *     .map(i => i.result!.s3Key);
 *
 * Error handling snippet:
 *   items.filter(i => i.status === 'error').forEach(e => toast.error(e.error?.message));
 *
 * Removing finished entries:
 *   removeFile(fileId)
 *
 * Resetting all state:
 *   reset()
 *
 * Edge Cases / Notes:
 * - If a file is added multiple times it will be treated as distinct uploads (no dedupe yet).
 * - If you need concurrency limits, implement a small queue around startFile or adapt batchUploader.
 * - For large lists you might want virtualization (only list of items is exposed).
 * - Hook is SSR safe as long as not invoked before browser APIs; it uses `crypto.randomUUID` (polyfill if needed).
 */
export function useComponentUpload(): UseComponentUploadReturn {
  const [items, setItems] = useState<InternalItem[]>([]);
  const itemsRef = useRef<InternalItem[]>([]);
  itemsRef.current = items;

  const syncSet = (updater: (prev: InternalItem[]) => InternalItem[]) => {
    setItems((prev) => {
      const next = updater(prev);
      itemsRef.current = next;
      return next;
    });
  };

  const attachController = (
    fileId: string,
    controller: ReturnType<typeof uploadFile>,
  ) => {
    syncSet((prev) =>
      prev.map((it) =>
        it.fileId === fileId ? { ...it, controller, status: "uploading" } : it,
      ),
    );

    controller.on("progress", (p) => {
      syncSet((prev) =>
        prev.map((it) => (it.fileId === fileId ? { ...it, progress: p } : it)),
      );
    });

    controller.on("done", (res) => {
      syncSet((prev) =>
        prev.map((it) =>
          it.fileId === fileId
            ? {
                ...it,
                status: "done",
                result: res,
                progress: { ...it.progress!, stage: "done", percent: 100 },
              }
            : it,
        ),
      );
    });

    controller.on("error", (err: any) => {
      syncSet((prev) =>
        prev.map((it) =>
          it.fileId === fileId
            ? {
                ...it,
                status: it.status === "cancelled" ? "cancelled" : "error",
                error: {
                  kind: err?.kind || "UNKNOWN",
                  message: err?.message || "Upload failed",
                },
              }
            : it,
        ),
      );
    });

    controller.on("cancelled", () => {
      syncSet((prev) =>
        prev.map((it) =>
          it.fileId === fileId ? { ...it, status: "cancelled" } : it,
        ),
      );
    });
  };

  // (Reserved for future direct start API if needed)

  const addFiles: UseComponentUploadReturn["addFiles"] = ({
    files,
    ...rest
  }) => {
    const newItems: InternalItem[] = files.map((file) => ({
      fileId: crypto.randomUUID(), // temporary id until controller assigned; will replace after start
      file,
      module: rest.module,
      entityId: rest.entityId,
      progress: null,
      status: "idle",
      error: null,
      cancel: () => {},
      queuedInit: { ...rest, file },
    }));
    syncSet((prev) => [...prev, ...newItems]);
  };

  const startFile = (fileId: string) => {
    const item = itemsRef.current.find((i) => i.fileId === fileId);
    if (!item || item.status !== "idle" || !item.queuedInit) return;
    // Start and replace fileId with controller's id for full tracking
    const controller = uploadFile(item.queuedInit);
    const newId = controller.fileId;
    controller.on("progress", (p) => {
      syncSet((prev) =>
        prev.map((it) => (it.fileId === newId ? { ...it, progress: p } : it)),
      );
    });
    controller.on("done", (res) => {
      syncSet((prev) =>
        prev.map((it) =>
          it.fileId === newId ? { ...it, status: "done", result: res } : it,
        ),
      );
    });
    controller.on("error", (err: any) => {
      syncSet((prev) =>
        prev.map((it) =>
          it.fileId === newId
            ? {
                ...it,
                status: it.status === "cancelled" ? "cancelled" : "error",
                error: {
                  kind: err?.kind || "UNKNOWN",
                  message: err?.message || "Upload failed",
                },
              }
            : it,
        ),
      );
    });
    controller.on("cancelled", () => {
      syncSet((prev) =>
        prev.map((it) =>
          it.fileId === newId ? { ...it, status: "cancelled" } : it,
        ),
      );
    });

    syncSet((prev) =>
      prev.map((it) =>
        it.fileId === fileId
          ? {
              ...it,
              fileId: newId,
              controller,
              status: "uploading",
              queuedInit: undefined,
              cancel: () => controller.cancel(),
            }
          : it,
      ),
    );
  };

  const startAll = () => {
    const idle = itemsRef.current.filter((i) => i.status === "idle");
    idle.forEach((i) => startFile(i.fileId));
  };

  const cancelFile = useCallback((fileId: string) => {
    const item = itemsRef.current.find((i) => i.fileId === fileId);
    if (!item) return;
    item.controller?.cancel();
    syncSet((prev) =>
      prev.map((it) =>
        it.fileId === fileId ? { ...it, status: "cancelled" } : it,
      ),
    );
  }, []);

  const cancelAll = () => {
    itemsRef.current.forEach((i) => i.controller?.cancel());
    syncSet((prev) =>
      prev.map((it) => ({
        ...it,
        status:
          it.status === "done"
            ? it.status
            : it.status === "error"
              ? it.status
              : "cancelled",
      })),
    );
  };

  const removeFile = (fileId: string) => {
    syncSet((prev) => prev.filter((i) => i.fileId !== fileId));
  };

  const reset = () => {
    syncSet(() => []);
  };

  const uploadFileNow: UseComponentUploadReturn["uploadFileNow"] = (init) => {
    const controller = uploadFile(init);
    const base: InternalItem = {
      fileId: controller.fileId,
      file: init.file,
      module: init.module,
      entityId: init.entityId,
      progress: null,
      status: "uploading",
      error: null,
      cancel: () => controller.cancel(),
    };
    syncSet((prev) => [...prev, base]);
    attachController(controller.fileId, controller);
    return controller.fileId;
  };

  const batchUploadNow: UseComponentUploadReturn["batchUploadNow"] = (
    inits,
    _opts,
  ) => {
    // Fire them one by one (keeping per-item independence)
    inits.forEach((init) => uploadFileNow(init));
  };

  const overallPercent = useMemo(() => {
    const uploading = items.filter((i) => i.progress);
    if (uploading.length === 0) return 0;
    const sum = uploading.reduce(
      (acc, i) => acc + (i.progress?.percent || 0),
      0,
    );
    return Math.round(sum / uploading.length);
  }, [items]);

  const activeCount = useMemo(
    () => items.filter((i) => ["uploading", "idle"].includes(i.status)).length,
    [items],
  );
  const hasError = useMemo(
    () => items.some((i) => i.status === "error"),
    [items],
  );

  const publicItems: ComponentUploadItem[] = useMemo(
    () =>
      items.map((i) => ({
        fileId: i.fileId,
        file: i.file,
        module: i.module,
        entityId: i.entityId,
        progress: i.progress,
        status: i.status,
        result: i.result,
        error: i.error,
        cancel: () => cancelFile(i.fileId),
      })),
    [items, cancelFile],
  );

  return {
    items: publicItems,
    addFiles,
    startAll,
    startFile,
    cancelFile,
    cancelAll,
    removeFile,
    reset,
    overallPercent,
    activeCount,
    hasError,
    uploadFileNow,
    batchUploadNow,
  };
}
