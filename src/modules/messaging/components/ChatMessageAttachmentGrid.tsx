import React from 'react';
import type { ChatMessageAttachment } from '../types/chatMessage';

interface ChatMessageAttachmentGridProps {
  attachments: ChatMessageAttachment[];
}

// ChatFile component for file attachments
const ChatFile: React.FC<{ file: ChatMessageAttachment }> = ({ file }) => (
  <div className="flex items-center gap-2 bg-muted rounded p-2 text-xs mt-2">
    <span className="font-semibold">{file.name || 'File'}</span>
    {file.extension && <span className="text-muted-foreground">.{file.extension}</span>}
    {file.url && (
      <a
        href={file.url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-primary underline ml-2"
        download
      >
        Download
      </a>
    )}
    {file.size && <span className="ml-auto text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</span>}
  </div>
);

const ChatMessageAttachmentGrid: React.FC<ChatMessageAttachmentGridProps> = ({ attachments }) => {
  // Only show image attachments in the grid
  const images = attachments.filter(att => att.type === 'image');
  const files = attachments.filter(att => att.type === 'file');
  const count = images.length;
  if (count === 0 && files.length === 0) return null;

  // Helper for overlay
  const Overlay = ({ count }: { count: number }) => (
    <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded text-white text-lg font-bold">
      +{count}
    </div>
  );

  let imageGrid = null;
  if (count === 1) {
    imageGrid = (
      <div className="mt-2">
        <img src={images[0].url} alt={images[0].name || ''} className="rounded w-full max-h-60 object-cover" />
      </div>
    );
  } else if (count === 2) {
    imageGrid = (
      <div className="grid grid-cols-2 gap-2 mt-2">
        {images.map(img => (
          <img key={img.id} src={img.url} alt={img.name || ''} className="rounded w-full h-32 object-cover" />
        ))}
      </div>
    );
  } else if (count === 3) {
    imageGrid = (
      <div className="grid grid-cols-3 gap-2 mt-2">
        {images.map(img => (
          <img key={img.id} src={img.url} alt={img.name || ''} className="rounded w-full h-32 object-cover" />
        ))}
      </div>
    );
  } else if (count === 4) {
    imageGrid = (
      <div className="grid grid-cols-2 gap-2 mt-2">
        {images.map(img => (
          <img key={img.id} src={img.url} alt={img.name || ''} className="rounded w-full h-32 object-cover" />
        ))}
      </div>
    );
  } else if (count > 4) {
    imageGrid = (
      <div className="grid grid-cols-2 gap-2 mt-2">
        {images.slice(0, 3).map(img => (
          <img key={img.id} src={img.url} alt={img.name || ''} className="rounded w-full h-32 object-cover" />
        ))}
        <div className="relative">
          <img src={images[3].url} alt={images[3].name || ''} className="rounded w-full h-32 object-cover" />
          <Overlay count={count - 4} />
        </div>
      </div>
    );
  }

  return (
    <>
      {imageGrid}
      {files.map(file => (
        <ChatFile key={file.id} file={file} />
      ))}
    </>
  );
};

export default ChatMessageAttachmentGrid; 