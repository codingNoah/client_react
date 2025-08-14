"use client";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Download, Eye, FileText, Trash2 } from "lucide-react";
import type { FileUpload } from "@/modules/property-listing/lib/type";

export function UploadProgress({ upload }: { upload: FileUpload }) {
  return (
    <div className="bg-white border rounded-lg p-4 mb-4">
      <div className="flex items-center gap-3 mb-2">
        <FileText className="h-5 w-5 text-blue-500 mx-auto mb-4" />
        <span className="text-sm font-medium">{upload.file.name}</span>
      </div>
      <Progress value={upload.progress} className="mb-2" />
      <div className="flex justify-between items-center">
        <span className="text-xs text-gray-500">
          {upload.status === "complete"
            ? "Upload complete"
            : `${Math.round(upload.progress)}% uploading`}
        </span>
        {upload.status === "complete" && (
          <div className="flex gap-1">
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
              <Download className="h-3 w-3" />
            </Button>
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
              <Eye className="h-3 w-3" />
            </Button>
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-red-500">
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

