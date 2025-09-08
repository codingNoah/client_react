// Predefined upload modules used across the app.
// Extend this list as new functional areas need media uploads.
// Keeping the list centralized prevents typos and enables type safety.

export const UPLOAD_MODULES = [
  "PROPERTY_IMAGES",
  "PROPERTY_DOCUMENT",
  "PROPERTY_CONTRACT",
  "USER_PROFILE_PHOTO",
  "USER_BANNER",
  "POST_MEDIA",
  "MESSAGE_ATTACHMENT",
  "REPORT_EXPORT",
  "GENERIC", // fallback / misc
] as const;

export type UploadModule = (typeof UPLOAD_MODULES)[number];

export function isUploadModule(v: string): v is UploadModule {
  // Strict equality match (case sensitive by design)
  return (UPLOAD_MODULES as readonly string[]).includes(v);
}

// Optional helper for suggestions / UI lists
export function listUploadModules(): UploadModule[] {
  return [...UPLOAD_MODULES];
}
