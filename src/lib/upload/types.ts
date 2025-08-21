import type { UploadModule } from "./modules";

export type UploadStage =
  | "idle"
  | "requesting_url"
  | "uploading"
  | "verifying"
  | "done"
  | "error"
  | "cancelled";

export interface UploadProgress {
  fileId: string;
  stage: UploadStage;
  loaded: number; // bytes uploaded so far
  total: number; // total bytes (file.size)
  percent: number; // 0..100
  speedBps?: number; // instantaneous or smoothed bytes/sec
  estMsRemaining?: number; // estimated milliseconds remaining
  timestamp: number; // Date.now()
}

export interface UploadResult {
  fileId: string;
  s3Key: string;
  module: UploadModule;
  entityId: string;
  originalName: string;
  size: number;
  contentType: string;
  etag?: string;
  durationMs: number;
  url?: string; // optional public or CDN URL if buildPublicUrl provided
  context?: Record<string, unknown>;
}

export type UploadErrorKind =
  | "VALIDATION"
  | "PRESIGN_FAILED"
  | "UPLOAD_FAILED"
  | "ABORTED"
  | "EXPIRED_URL"
  | "UNKNOWN";

export class UploadError extends Error {
  kind: UploadErrorKind;
  fileId: string;
  module: UploadModule;
  httpStatus?: number;
  responseBody?: unknown;
  cause?: unknown;
  constructor(params: {
    kind: UploadErrorKind;
    message: string;
    fileId: string;
    module: UploadModule;
    cause?: unknown;
    httpStatus?: number;
    responseBody?: unknown;
  }) {
    super(params.message);
    this.name = "UploadError";
    this.kind = params.kind;
    this.fileId = params.fileId;
    this.module = params.module;
    this.cause = params.cause;
    this.httpStatus = params.httpStatus;
    this.responseBody = params.responseBody;
  }
}

export interface PresignResponse {
  upload_url: string;
  s3_key: string;
  expires_in: number; // seconds until expiration
}

export interface UploadInit {
  file: File;
  module: UploadModule;
  entityId: string;
  contentType?: string; // override file.type if needed
  onProgress?: (p: UploadProgress) => void; // optional callback
  signal?: AbortSignal; // external cancellation
  context?: Record<string, unknown>; // caller-defined metadata
}

export interface UploadConfig {
  presign: (args: {
    fileName: string;
    contentType: string;
    module: UploadModule;
    entityId: string;
  }) => Promise<PresignResponse>;
  allowedMimeTypes?: string[]; // optional override (backend is final authority)
  maxFileSizeBytes?: number; // size guard
  defaultConcurrency?: number; // for batch uploads
  buildPublicUrl?: (s3Key: string) => string | undefined;
  throttleMs?: number; // progress throttle (ms)
  retry?: {
    maxAttempts: number; // includes initial attempt
    baseDelayMs?: number; // default 300
    maxDelayMs?: number; // cap
  };
}

export interface SingleUploadController {
  fileId: string;
  promise: Promise<UploadResult>;
  cancel: () => void;
  on: (
    event: "progress" | "done" | "error" | "state" | "cancelled",
    handler: (payload: any) => void,
  ) => void;
  off: (
    event: "progress" | "done" | "error" | "state" | "cancelled",
    handler: (payload: any) => void,
  ) => void;
  getProgress: () => UploadProgress;
}

export interface BatchOptions {
  concurrency?: number;
  abortOnFirstError?: boolean; // if true, cancels remaining on first failure
}

export interface BatchStats {
  total: number;
  completed: number;
  failed: number;
  cancelled: number;
  bytesUploaded: number;
  bytesTotal: number;
  percent: number;
  durationMs: number;
}

export interface BatchUploadController {
  uploads: SingleUploadController[];
  on: (
    event:
      | "progress" // aggregate progress
      | "file_done"
      | "file_error"
      | "file_progress"
      | "all_done"
      | "summary",
    handler: (payload: any) => void,
  ) => void;
  off: (
    event:
      | "progress"
      | "file_done"
      | "file_error"
      | "file_progress"
      | "all_done"
      | "summary",
    handler: (payload: any) => void,
  ) => void;
  cancelAll: () => void;
  stats: () => BatchStats;
  promise: Promise<{
    results: UploadResult[];
    errors: UploadError[];
    stats: BatchStats;
  }>; // resolves when all done
}
