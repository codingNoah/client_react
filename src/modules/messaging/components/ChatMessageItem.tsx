import React from 'react';
import type { ChatMessage } from '@/modules/messaging/types/chatMessage';
import ChatMessageReplyPreview from '@/modules/messaging/components/ChatMessageReplyPreview';
import ChatMessageAttachmentGrid from '@/modules/messaging/components/ChatMessageAttachmentGrid';
import ChatMessageStatusIndicator from '@/modules/messaging/components/ChatMessageStatusIndicator';

export interface ChatMessageItemProps {
  chatMessage: ChatMessage;
}

const ChatMessageItem: React.FC<ChatMessageItemProps> = ({ chatMessage }) => {
  // Deleted message
  if (chatMessage.isDeleted) {
    return (
      <div className="flex flex-col items-start">
        <span className="italic text-xs text-muted-foreground">This message was deleted</span>
        <span className="text-xs text-muted-foreground mt-1">{chatMessage.time}</span>
      </div>
    );
  }

  // System message
  if (chatMessage.isSystem) {
    return (
      <div className="flex flex-col items-center my-2">
        <span className="text-xs text-muted-foreground bg-accent/40 px-2 py-1 rounded">{chatMessage.content}</span>
        <span className="text-xs text-muted-foreground mt-1">{chatMessage.time}</span>
      </div>
    );
  }

  return (
    <div className={`flex flex-col ${chatMessage.senderId === 'me' ? 'items-end' : 'items-start'}`}>
      {chatMessage.isReply && chatMessage.replyTo && (
        <ChatMessageReplyPreview replyTo={chatMessage.replyTo} />
      )}
      <div className={`rounded-lg px-3 py-2 shadow-sm ${chatMessage.senderId === 'me' ? 'bg-primary text-primary-foreground' : 'bg-card text-card-foreground'}`}>
        {chatMessage.content}
        {chatMessage.editedAt && <span className="ml-2 text-xs italic">(edited)</span>}
        <ChatMessageAttachmentGrid attachments={chatMessage.attachments || []} />
      </div>
      <div className="flex items-center gap-2 mt-1">
        <span className="text-xs text-muted-foreground">{chatMessage.time}</span>
        <ChatMessageStatusIndicator status={chatMessage.status} />
      </div>
    </div>
  );
};

export default ChatMessageItem; 