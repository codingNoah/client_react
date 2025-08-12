"use client";

import { useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Upload, FileText, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function UploadDropzoneDialog({
  open,
  documentType,
  onOpenChange,
  onDone,
}: {
  open: boolean;
  documentType: string;
  onOpenChange: (open: boolean) => void;
  onDone: (file: File) => void;
}) {
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const files = e.dataTransfer.files;
    if (files && files[0]) handleFileSelect(files[0]);
  };

  const handleFileSelect = (file: File) => {
    setUploadedFile(file);
    setIsUploading(true);
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          return 100;
        }
        return prev + Math.random() * 20;
      });
    }, 200);
  };

  return (
    <Dialog modal={false} open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="!w-[30vw] sm:!max-w-[30vw] max-w-none !max-h-[73vh] min-h-[40vh] bg-card text-card-foreground p-6 !flex !flex-col"
      >
        <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <DialogTitle className="text-lg font-medium">Upload "{documentType}" PDF</DialogTitle>
          <Button type="button" variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => onOpenChange(false)}>
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>

        <div className="space-y-4">
          <div
            className={cn(
              "border-2 border-dashed rounded-lg p-12 text-center transition-all",
              dragActive ? "border-blue-400 bg-blue-50" : "border-blue-300 bg-blue-50/30",
            )}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <div className="bg-blue-200 rounded-lg p-3 w-fit mx-auto mb-4">
              <Upload className="h-6 w-6 text-blue-600" />
            </div>
            <p className="text-gray-600 mb-4">Drag to drop Files</p>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelect(file);
              }}
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            />
            <Button type="button" variant="secondary" className="bg-blue-200 hover:bg-blue-300 text-gray-700" onClick={() => fileInputRef.current?.click()}>
              Choose File
            </Button>
          </div>

          {uploadedFile && (
            <div className={cn("border-2 border-dashed rounded-lg p-4 transition-all", isUploading ? "border-blue-400 bg-blue-50" : "border-gray-300 bg-gray-50")}> 
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-blue-500 rounded p-2">
                    <FileText className="h-5 w-5 text-white" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">{uploadedFile.name}</span>
                </div>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-red-400 hover:text-red-600" onClick={() => { setUploadedFile(null); setUploadProgress(0); setIsUploading(false); }}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              {isUploading && (
                <div className="mt-3">
                  <Progress value={uploadProgress} className="h-1" />
                  <p className="text-xs text-gray-500 mt-1">{Math.round(uploadProgress)}% uploading...</p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-6">
          <Button  type="button" variant="outline" onClick={() => onOpenChange(false)} className="text-gray-600">
            Cancel
          </Button>
          <Button type="button" onClick={() => uploadedFile && onDone(uploadedFile)} disabled={!uploadedFile || isUploading} className={cn(uploadedFile && !isUploading ? "bg-blue-600 hover:bg-blue-700" : "bg-gray-400")}> 
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

