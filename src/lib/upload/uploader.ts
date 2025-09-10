import { isUploadModule } from "./modules";
import type {
  UploadInit,
  UploadConfig,
  UploadProgress,
  UploadResult,
  UploadErrorKind,
  SingleUploadController,
} from "./types";
import { UploadError } from "./types";

// Lightweight event emitter (no external dep)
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
        /* swallow */
      }
    });
  }
}

let _config: UploadConfig | null = null;
export function configureUploader(cfg: UploadConfig) {
  _config = { ...cfg };
}
export function getUploadConfig(): UploadConfig {
  if (!_config)
    throw new Error(
      "Uploader not configured: call configureUploader() early in app.",
    );
  return _config;
}

// Utility
function genId(): string {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function buildError(params: {
  kind: UploadErrorKind;
  message: string;
  fileId: string;
  module: string;
  cause?: unknown;
  httpStatus?: number;
  responseBody?: unknown;
}): UploadError {
  return new UploadError({
    kind: params.kind,
    message: params.message,
    fileId: params.fileId,
    module: isUploadModule(params.module) ? params.module : "GENERIC",
    cause: params.cause,
    httpStatus: params.httpStatus,
    responseBody: params.responseBody,
  });
}

function throttle<T extends (...a: any[]) => void>(fn: T, ms: number): T {
  if (ms <= 0) return fn as T;
  let last = 0;
  let timer: number | null = null;
  let lastArgs: any[] | null = null;
  const invoke = () => {
    last = Date.now();
    if (lastArgs) {
      fn(...lastArgs);
      lastArgs = null;
    }
  };
  return ((...args: any[]) => {
    const now = Date.now();
    if (now - last >= ms) {
      last = now;
      fn(...args);
    } else {
      lastArgs = args;
      if (timer == null) {
        timer = window.setTimeout(
          () => {
            timer = null;
            invoke();
          },
          ms - (now - last),
        );
      }
    }
  }) as T;
}

export function isAllowedMimeType(file: File): boolean {
  const cfg = getUploadConfig();
  if (!cfg.allowedMimeTypes || cfg.allowedMimeTypes.length === 0) return true;
  return cfg.allowedMimeTypes.includes(file.type);
}

interface InternalState {
  progress: UploadProgress;
  aborted: boolean;
  done: boolean;
}

export function uploadFile(init: UploadInit): SingleUploadController {
  const cfg = getUploadConfig();
  const fileId = genId();
  const startTime = Date.now();
  const file = init.file;
  const contentType =
    init.contentType || file.type || "application/octet-stream";

  // Validation
  if (!isUploadModule(init.module)) {
    throw buildError({
      kind: "VALIDATION",
      message: `Invalid module: ${init.module}`,
      fileId,
      module: init.module,
    });
  }
  if (!init.entityId) {
    throw buildError({
      kind: "VALIDATION",
      message: "entityId required",
      fileId,
      module: init.module,
    });
  }
  if (!isAllowedMimeType(file)) {
    throw buildError({
      kind: "VALIDATION",
      message: `Disallowed mime type: ${file.type}`,
      fileId,
      module: init.module,
    });
  }
  if (cfg.maxFileSizeBytes && file.size > cfg.maxFileSizeBytes) {
    throw buildError({
      kind: "VALIDATION",
      message: `File exceeds max size (${file.size} > ${cfg.maxFileSizeBytes})`,
      fileId,
      module: init.module,
    });
  }

  const emitter = new Emitter();
  const state: InternalState = {
    progress: {
      fileId,
      stage: "requesting_url",
      loaded: 0,
      total: file.size,
      percent: 0,
      timestamp: Date.now(),
    },
    aborted: false,
    done: false,
  };

  const getProgress = () => state.progress;

  const updateProgress = (patch: Partial<UploadProgress>) => {
    state.progress = { ...state.progress, ...patch, timestamp: Date.now() };
    emitter.emit("progress", state.progress);
    emitter.emit("state", state.progress);
    init.onProgress?.(state.progress);
  };

  const throttledUpdate = throttle(updateProgress, cfg.throttleMs ?? 0);

  let xhr: XMLHttpRequest | null = null;
  const abort = () => {
    if (state.done || state.aborted) return;
    state.aborted = true;
    if (xhr && xhr.readyState !== 4) xhr.abort();
    updateProgress({ stage: "cancelled" });
    emitter.emit("cancelled", { fileId });
  };

  const doUpload = async () => {
    try {
      // Respect external AbortSignal early
      if (init.signal?.aborted) {
        abort();
        throw buildError({
          kind: "ABORTED",
          message: "Upload aborted (pre-start)",
          fileId,
          module: init.module,
        });
      }

      // Listen to external signal
      init.signal?.addEventListener("abort", abort);

      // Presign
      let presignResp: {
        upload_url: string;
        s3_key: string;
        expires_in: number;
      };
      try {
        presignResp = await cfg.presign({
          fileName: file.name,
          contentType,
          module: init.module,
          entityId: init.entityId,
        });
      } catch (e: any) {
        throw buildError({
          kind: "PRESIGN_FAILED",
          message: e?.message || "Presign failed",
          fileId,
          module: init.module,
          cause: e,
        });
      }

      if (state.aborted)
        throw buildError({
          kind: "ABORTED",
          message: "Aborted after presign",
          fileId,
          module: init.module,
        });

      updateProgress({ stage: "uploading" });

      const total = file.size;
      let lastLoaded = 0;
      let lastTime = Date.now();

      xhr = new XMLHttpRequest();
      xhr.open("PUT", presignResp.upload_url, true);
      xhr.setRequestHeader("Content-Type", contentType);

      xhr.upload.onprogress = (e) => {
        if (!e.lengthComputable) return;
        const loaded = e.loaded;
        const percent =
          total === 0
            ? 100
            : Math.min(100, Math.round((loaded / total) * 1000) / 10);
        const now = Date.now();
        const deltaBytes = loaded - lastLoaded;
        const deltaTime = now - lastTime || 1;
        const speedBps = (deltaBytes * 1000) / deltaTime;
        const estMsRemaining =
          speedBps > 0 ? ((total - loaded) / speedBps) * 1000 : undefined;
        lastLoaded = loaded;
        lastTime = now;
        throttledUpdate({
          loaded,
          total,
          percent,
          speedBps,
          estMsRemaining,
          stage: "uploading",
        });
      };

      const result: UploadResult = {
        fileId,
        s3Key: presignResp.s3_key,
        module: init.module,
        entityId: init.entityId,
        originalName: file.name,
        size: file.size,
        contentType,
        durationMs: 0,
        etag: undefined,
        url: undefined,
        context: init.context,
      };

      const finalizeSuccess = () => {
        state.done = true;
        updateProgress({ stage: "verifying", loaded: total, percent: 100 });
        // (Placeholder for future verification / HEAD request)
        updateProgress({ stage: "done" });
        result.durationMs = Date.now() - startTime;
        if (cfg.buildPublicUrl) {
          try {
            result.url = cfg.buildPublicUrl(result.s3Key);
          } catch {
            /* ignore */
          }
        }
        emitter.emit("done", result);
        return result;
      };

      const handleFailure = (
        kind: UploadErrorKind,
        message: string,
        httpStatus?: number,
      ) => {
        const err = buildError({
          kind,
          message,
          fileId,
          module: init.module,
          httpStatus,
        });
        state.done = true;
        updateProgress({ stage: kind === "ABORTED" ? "cancelled" : "error" });
        emitter.emit("error", err);
        throw err;
      };

      xhr.onreadystatechange = () => {
        if (!xhr) return;
        if (xhr.readyState === 4) {
          if (state.aborted) {
            handleFailure("ABORTED", "Upload aborted");
            return;
          }
          if (xhr.status === 200 || xhr.status === 204) {
            const etag = xhr.getResponseHeader("ETag") || undefined;
            if (etag) result.etag = etag.replace(/"/g, "");
            // success
            resolvePromise(finalizeSuccess());
          } else if (xhr.status === 403) {
            handleFailure(
              "EXPIRED_URL",
              "Presigned URL expired or forbidden",
              xhr.status,
            );
          } else {
            handleFailure(
              "UPLOAD_FAILED",
              `Upload failed (status ${xhr.status})`,
              xhr.status,
            );
          }
        }
      };

      xhr.onerror = () => {
        if (state.aborted) return;
        handleFailure("UPLOAD_FAILED", "Network error during upload");
      };

      xhr.onabort = () => {
        if (state.aborted) return; // already handled
        handleFailure("ABORTED", "Upload aborted by browser");
      };

      xhr.send(file);
    } catch (err) {
      rejectPromise(err);
    }
  };

  let resolvePromise: (v: UploadResult) => void;
  let rejectPromise: (e: any) => void;
  const promise = new Promise<UploadResult>((res, rej) => {
    resolvePromise = res;
    rejectPromise = rej;
  });

  // Kick off (async)
  void doUpload();

  const controller: SingleUploadController = {
    fileId,
    promise,
    cancel: abort,
    on: (e, h) => emitter.on(e, h),
    off: (e, h) => emitter.off(e, h),
    getProgress,
  };

  return controller;
}
