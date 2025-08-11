"use client";

import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";

export function DocumentCard({
  title,
  isCustom = false,
  onUpload,
  onAddCustom,
}: {
  title: string;
  isCustom?: boolean;
  onUpload: () => void;
  onAddCustom?: () => void;
}) {
  return (
    <div className="bg-[#1179EC0F] rounded-lg p-4 h-24 flex items-center justify-between hover:bg-gray-100 transition-colors">
      <span className="text-sm font-medium text-gray-700">{title}</span>
      {isCustom ? (
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 text-gray-400 hover:text-gray-600"
          onClick={onAddCustom}
        >
          +
        </Button>
      ) : (
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={onUpload}>
          <div className="h-8 w-8 rounded-full border-2 border-gray-300 flex items-center justify-center hover:border-gray-400 transition-colors">
            <Upload className="h-4 w-4 text-gray-400" />
          </div>
        </Button>
      )}
    </div>
  );
}

