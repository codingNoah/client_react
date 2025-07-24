import React from 'react';
import type { ChatMessageAttachment } from '../types/chatMessage';
import ChatFile from './ChatFile'; // Use the shared component

interface ChatMessageAttachmentGridProps {
  attachments: ChatMessageAttachment[];
}

const ChatMessageAttachmentGrid: React.FC<ChatMessageAttachmentGridProps> = ({ attachments }) => {
  // Only show image attachments in the grid
  const images = attachments.filter(att => att.type === 'image');
  // Use a type guard to ensure files have the required props for ChatFile
  const files = attachments.filter(
    (att): att is ChatMessageAttachment & { url: string; name: string } =>
      att.type === 'file' && !!att.url && !!att.name
  );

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
      <div className="flex flex-col gap-2 mt-2">
        {files.map(file => (
          <ChatFile
            key={file.id}
            name={file.name}
            url={file.url}
            size={file.size}
            extension={file.extension}
          />
        ))}
      </div>
    </>
  );
};

export default ChatMessageAttachmentGrid; 