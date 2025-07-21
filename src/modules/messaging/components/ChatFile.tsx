import React from "react";
import { FileText, Download } from "lucide-react";
import { formatFileSize } from '@/lib/utils'
export interface ChatFileProps {
  name: string;
  size?: number; // in bytes
  extension?: string;
  url: string;
}


const ChatFile: React.FC<ChatFileProps> = ({ name, size, extension, url }) => {
  return (
    <div className="flex items-center gap-3 bg-[#2E6ECD] dark:bg-[#204080] rounded-lg px-3 py-2 shadow-sm max-w-xs w-full">
      {/* File Icon */}
      <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-md">
        <FileText className="w-6 h-6" />
      </div>
      {/* File Info */}
      <div className="flex-1 min-w-0">
        <div className="font-medium text-sm text-white truncate">{name}</div>
        <div className="text-xs text-white">
          {formatFileSize(size)}
          {extension ? ` • ${extension.toUpperCase()}` : ""}
        </div>
      </div>
      {/* Download Button */}
      <a
        href={url}
        download
        className="flex-shrink-0 p-2 rounded-md hover:bg-accent transition-colors"
      >
        <Download className="w-5 h-5 text-white" />
      </a>
    </div>
  );
};

export default ChatFile;
