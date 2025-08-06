// src/components/MediaUpload.tsx
import { useState, useRef, type ChangeEvent } from "react";
import { useGetUploadUrlMutation } from "@/redux/api/media/mediaApi";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  CheckCircle,
  XCircle,
  Upload,
  File,
  Image,
  Video,
  FileText,
  Music,
} from "lucide-react";
import { useApiMutation } from "@/hooks/useApiMutation";

interface MediaUploadProps {
  module: string;
  entityId: string;
  onUploadComplete?: (s3Key: string) => void;
}

const MAX_FILE_SIZE = 104857600; // 100 MB in bytes

export function MediaUpload({
  module,
  entityId,
  onUploadComplete,
}: MediaUploadProps) {
  const [getUploadUrl, { isLoading: isGettingUrl }] = useGetUploadUrlMutation();
  const [file, setFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<
    "idle" | "uploading" | "success" | "error" | "disabled"
  >("idle");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      if (selectedFile.size > MAX_FILE_SIZE) {
        setUploadError("File size exceeds maximum limit of 100 MB.");
        setFile(selectedFile);
        setUploadStatus("disabled");
        return;
      }
      setFile(selectedFile);
      setUploadStatus("idle");
      setUploadError(null);
    }
  };

  const [executeGetUploadUrl] = useApiMutation(getUploadUrl, {
    checkSuccess: (response) => response.success && !!response.data,
    onSuccess: (response) => {
      if (!response.data) {
        setUploadStatus("error");
        setUploadError("No upload URL returned from server.");
        return;
      }
      const { upload_url, s3_key } = response.data;

      const xhr = new XMLHttpRequest();
      xhr.open("PUT", upload_url, true);
      xhr.setRequestHeader("Content-Type", file!.type);
      xhr.withCredentials = false;

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const progress = Math.round((event.loaded / event.total) * 100);
          setUploadProgress(progress);
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          setUploadStatus("success");
          if (onUploadComplete) {
            onUploadComplete(s3_key);
          }
        } else {
          setUploadStatus("error");
          setUploadError("Upload failed. Please try again.");
        }
      };

      xhr.onerror = () => {
        setUploadStatus("error");
        setUploadError("Network error occurred during upload.");
      };

      xhr.send(file!);
    },
    onBusinessError: (response) => {
      setUploadStatus("error");
      setUploadError(response.message || "Failed to get upload URL");
    },
    onApiError: (error) => {
      setUploadStatus("error");
      setUploadError(error.message || "An unknown error occurred");
    },
  });

  const handleUpload = () => {
    if (!file) return;

    setUploadStatus("uploading");
    setUploadProgress(0);
    setUploadError(null);

    executeGetUploadUrl({
      file_name: file.name,
      content_type: file.type,
      module,
      entity_id: entityId,
    });
  };

  const getFileIcon = () => {
    if (!file) return <File className="text-muted-foreground h-8 w-8" />;

    if (file.type.startsWith("image/")) {
      return <Image className="text-muted-foreground h-8 w-8" />;
    } else if (file.type.startsWith("video/")) {
      return <Video className="text-muted-foreground h-8 w-8" />;
    } else if (file.type.startsWith("audio/")) {
      return <Music className="text-muted-foreground h-8 w-8" />;
    } else {
      return <FileText className="text-muted-foreground h-8 w-8" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " bytes";
    else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
    else return (bytes / 1048576).toFixed(1) + " MB";
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Media Upload
        </CardTitle>
        <CardDescription>
          Upload files directly to our secure storage. Supported formats:
          images, videos, audio, PDFs.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* File Input */}
        <div
          className="border-border hover:bg-accent/50 cursor-pointer rounded-lg border-2 border-dashed p-6 text-center transition-colors"
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            onChange={handleFileChange}
            accept="image/*,video/*,audio/*,.pdf"
          />
          <div className="flex flex-col items-center justify-center gap-2">
            {getFileIcon()}
            <p className="text-muted-foreground text-sm">
              {file ? file.name : "Click to select a file or drag and drop"}
            </p>
            {file && (
              <Badge variant="secondary" className="mt-1">
                {formatFileSize(file.size)}
              </Badge>
            )}
          </div>
        </div>

        {/* Upload Progress */}
        {uploadStatus === "uploading" && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Uploading...</span>
              <span className="text-muted-foreground">{uploadProgress}%</span>
            </div>
            <Progress value={uploadProgress} className="w-full" />
          </div>
        )}

        {/* Status Messages */}
        {uploadStatus === "success" && (
          <Alert className="border-green-500/50 bg-green-500/10">
            <CheckCircle className="h-4 w-4 text-green-500" />
            <AlertTitle className="text-green-500">
              Upload successful!
            </AlertTitle>
            <AlertDescription>
              Your file has been uploaded and is ready to use.
            </AlertDescription>
          </Alert>
        )}

        {uploadStatus === "error" ||
          (uploadStatus === "disabled" && (
            <Alert className="border-destructive/50 bg-destructive/10">
              <XCircle className="text-destructive h-4 w-4" />
              <AlertTitle className="text-destructive">
                Upload failed
              </AlertTitle>
              <AlertDescription>{uploadError}</AlertDescription>
            </Alert>
          ))}

        {/* Action Buttons */}
        <div className="flex justify-end gap-2">
          {file && uploadStatus !== "uploading" && (
            <Button
              variant="outline"
              onClick={() => {
                setFile(null);
                setUploadStatus("idle");
                if (fileInputRef.current) {
                  fileInputRef.current.value = "";
                }
              }}
            >
              Clear
            </Button>
          )}
          <Button
            onClick={handleUpload}
            disabled={
              !file ||
              uploadStatus === "uploading" ||
              uploadStatus === "disabled" ||
              isGettingUrl
            }
            className="min-w-[100px]"
          >
            {uploadStatus === "uploading" || isGettingUrl
              ? "Processing..."
              : "Upload"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
