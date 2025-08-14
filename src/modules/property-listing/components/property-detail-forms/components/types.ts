export type UploadStatus = "uploading" | "complete" | "error";

export interface FileUpload {
  file: File;
  progress: number;
  status: UploadStatus;
  id: string;
}

export interface DocumentFile {
  name: string;
  id: string;
  uploadDate: string;
}

export interface DocumentTypeWithFiles {
  type: string;
  files: DocumentFile[];
}

