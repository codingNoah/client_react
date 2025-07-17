import React from 'react';
import type { ChatMessageAttachment } from '../types/chatMessage';

interface ChatMessageAttachmentGridProps {
  attachments: ChatMessageAttachment[];
}

const ChatMessageAttachmentGrid: React.FC<ChatMessageAttachmentGridProps> = ({ attachments }) => {
  if (!attachments || attachments.length === 0) return null;
  return (
    <div className="grid grid-cols-2 gap-2 mt-2">
      {attachments.map(att => (
        <div key={att.id} className="bg-muted rounded p-2 text-xs">
          {att.type === 'image' ? (
            <span>Image: {att.name || att.url}</span>
          ) : (
            <span>File: {att.name || att.url}</span>
          )}
        </div>
      ))}
    </div>
  );
};

export default ChatMessageAttachmentGrid; 