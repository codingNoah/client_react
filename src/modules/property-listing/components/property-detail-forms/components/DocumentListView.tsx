"use client";

import { Button } from "@/components/ui/button";
import { FileText, Share, Eye, Trash2 } from "lucide-react";
import type { DocumentTypeWithFiles } from "@/modules/property-listing/lib/type";

export function DocumentListView({
  items,
  onUpload,
}: {
  items: DocumentTypeWithFiles[];
  onUpload: (type: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 text-sm font-medium text-gray-600 pb-2 border-b">
        <div>Document Types</div>
        <div>Files</div>
      </div>

      {items.map((docType, index) => (
        <div key={index} className="grid grid-cols-2 gap-4 py-3 border-b border-gray-100">
          <div className="text-sm font-medium text-gray-700">{docType.type}</div>
          <div className="space-y-2">
            {docType.files.length > 0 ? (
              docType.files.map((file) => (
                <div key={file.id} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-700">{file.name}</span>
                    {docType.files.length > 1 && <span className="bg-gray-200 text-xs px-2 py-1 rounded">1+</span>}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                      <Share className="h-3 w-3" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                      <Eye className="h-3 w-3" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-red-500">
                      <Trash2 className="h-3 w-3" />
                    </Button>
                    <Button variant="outline" size="sm" className="ml-2 bg-transparent" onClick={() => onUpload(docType.type)}>
                      Upload
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <Button variant="outline" size="sm" onClick={() => onUpload(docType.type)}>
                Upload
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

