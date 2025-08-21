import { uploadFile } from "./uploader";
import type {
  UploadInit,
  BatchOptions,
  BatchStats,
  BatchUploadController,
  SingleUploadController,
  UploadResult,
} from "./types";
import { UploadError } from "./types";
import { getUploadConfig } from "./uploader";

class Emitter {
  private listeners: Record<string, Set<(p: any) => void>> = {};
  on(event: string, cb: (p: any) => void) {
    if (!this.listeners[event]) this.listeners[event] = new Set();
    this.listeners[event].add(cb);
  }
  off(event: string, cb: (p: any) => void) {
    this.listeners[event]?.delete(cb);
  }
  emit(event: string, payload: any) {
    this.listeners[event]?.forEach((cb) => {
      try {
        cb(payload);
      } catch (_err) {
        /* ignore */
      }
    });
  }
}

export function uploadFiles(
  inits: UploadInit[],
  options?: BatchOptions,
): BatchUploadController {
  const cfg = getUploadConfig();
  const concurrency = options?.concurrency ?? cfg.defaultConcurrency ?? 3;
  const abortOnFirstError = options?.abortOnFirstError ?? false;
  const queue = [...inits];
  const uploads: SingleUploadController[] = [];
  const emitter = new Emitter();
  const startedAt = Date.now();

  const results: UploadResult[] = [];
  const errors: UploadError[] = [];

  let active = 0;
  const cancelled = 0; // placeholder for future explicit cancel tracking
  let _doneCount = 0; // currently not surfaced; kept for potential future use
  let failed = 0;
  const totalBytes = inits.reduce((acc, i) => acc + i.file.size, 0);
  let uploadedBytes = 0; // sum of last known loaded for each file
  const lastLoadedPerFile: Record<string, number> = {};

  const updateAggregateProgress = () => {
    const percent =
      totalBytes === 0
        ? 100
        : Math.min(100, (uploadedBytes / totalBytes) * 100);
    emitter.emit("progress", {
      loaded: uploadedBytes,
      total: totalBytes,
      percent,
      timestamp: Date.now(),
      aggregate: true,
    });
  };

  const tryStartNext = () => {
    while (active < concurrency && queue.length > 0) {
      const init = queue.shift()!;
      const controller = uploadFile({
        ...init,
        onProgress: (p) => {
          // External per-file callback
          init.onProgress?.(p);
          // Track delta for aggregate
          const prev = lastLoadedPerFile[p.fileId] || 0;
          lastLoadedPerFile[p.fileId] = p.loaded;
          uploadedBytes += p.loaded - prev;
          emitter.emit("file_progress", p);
          updateAggregateProgress();
        },
      });
      uploads.push(controller);
      active++;

      controller.promise
        .then((res) => {
          results.push(res);
          _doneCount++;
          active--;
          emitter.emit("file_done", res);
          if (abortOnFirstError && errors.length > 0) {
            // no-op (already aborted)
          }
          nextCycle();
        })
        .catch((err) => {
          if (err instanceof UploadError) errors.push(err);
          else
            errors.push(
              new UploadError({
                kind: "UNKNOWN",
                message: err?.message || "Unknown error",
                fileId: err?.fileId || "unknown",
                module: err?.module || "GENERIC",
              }),
            );
          failed++;
          active--;
          emitter.emit("file_error", err);
          if (abortOnFirstError) {
            // cancel remaining queued + active
            queue.splice(0); // empty queue
            uploads.forEach((u) => u.cancel());
          }
          nextCycle();
        });
    }

    if (queue.length === 0 && active === 0) {
      finalize();
    }
  };

  const nextCycle = () => {
    tryStartNext();
  };

  const cancelAll = () => {
    queue.splice(0);
    uploads.forEach((u) => u.cancel());
  };

  const finalize = () => {
    const durationMs = Date.now() - startedAt;
    const stats: BatchStats = {
      total: inits.length,
      completed: results.length,
      failed: failed,
      cancelled: cancelled, // currently only implicit; could track explicit per-file cancel
      bytesUploaded: uploadedBytes,
      bytesTotal: totalBytes,
      percent:
        totalBytes === 0
          ? 100
          : Math.min(100, (uploadedBytes / totalBytes) * 100),
      durationMs,
    };
    emitter.emit("all_done", { results, errors, stats });
    emitter.emit("summary", { results, errors, stats });
    resolvePromise({ results, errors, stats });
  };

  let resolvePromise: (v: {
    results: UploadResult[];
    errors: UploadError[];
    stats: BatchStats;
  }) => void;
  const promise = new Promise<{
    results: UploadResult[];
    errors: UploadError[];
    stats: BatchStats;
  }>((res) => {
    resolvePromise = res;
  });

  // Kick off
  tryStartNext();
  updateAggregateProgress();

  const controller: BatchUploadController = {
    uploads,
    on: (e, h) => emitter.on(e, h),
    off: (e, h) => emitter.off(e, h),
    cancelAll,
    stats: () => ({
      total: inits.length,
      completed: results.length,
      failed: failed,
      cancelled: cancelled,
      bytesUploaded: uploadedBytes,
      bytesTotal: totalBytes,
      percent:
        totalBytes === 0
          ? 100
          : Math.min(100, (uploadedBytes / totalBytes) * 100),
      durationMs: Date.now() - startedAt,
    }),
    promise,
  };

  return controller;
}
