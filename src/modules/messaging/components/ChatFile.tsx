import React from "react";
import { FileText, Download } from "lucide-react";

export interface ChatFileProps {
  name: string;
  size?: number; // in bytes
  extension?: string;
  url: string;
}

function formatFileSize(size?: number) {
  if (!size) return "";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  if (size < 1024 * 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  return `${(size / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

const ChatFile: React.FC<ChatFileProps> = ({ name, size, extension, url }) => {
  return (
    <div className="flex items-center gap-3 bg-surface-2 rounded-lg px-3 py-2 shadow-sm max-w-xs w-full">
      {/* File Icon */}
      <div className="flex-shrink-0 w-10 h-10 bg-accent flex items-center justify-center rounded-md">
        <FileText className="w-6 h-6 text-accent-foreground" />
      </div>
      {/* File Info */}
      <div className="flex-1 min-w-0">
        <div className="font-medium text-sm text-card-foreground truncate">{name}</div>
        <div className="text-xs text-muted-foreground">
          {formatFileSize(size)}
          {extension ? ` • ${extension.toUpperCase()}` : ""}
        </div>
      </div>
      {/* Download Button */}
      <a
        href={url}
        download
        className="flex-shrink-0 p-2 rounded-md hover:bg-accent transition-colors"
        title="Download file"
      >
        <Download className="w-5 h-5 text-accent-foreground" />
      </a>
    </div>
  );
};

export default ChatFile;
