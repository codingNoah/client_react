import React from 'react';
import type { ChatMessage } from '../types/chatMessage';

interface ChatMessageReplyPreviewProps {
  replyTo: ChatMessage;
}

const ChatMessageReplyPreview: React.FC<ChatMessageReplyPreviewProps> = ({ replyTo }) => {
  if (!replyTo) return null;
  return (
    <div className="bg-accent/30 rounded px-2 py-1 mb-1 text-xs text-muted-foreground">
      Replying to <b>{replyTo.senderId}</b>: {replyTo.content.slice(0, 40)}
    </div>
  );
};

export default ChatMessageReplyPreview; 