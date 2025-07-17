import React from 'react';
import type { ChatMessage } from '@/modules/messaging/types/chatMessage';
import ChatMessageReplyPreview from '@/modules/messaging/components/ChatMessageReplyPreview';
import ChatMessageAttachmentGrid from '@/modules/messaging/components/ChatMessageAttachmentGrid';
import ChatMessageStatusIndicator from '@/modules/messaging/components/ChatMessageStatusIndicator';

export interface ChatMessageItemProps {
  chatMessage: ChatMessage;
}

const ChatMessageItem: React.FC<ChatMessageItemProps> = ({ chatMessage }) => {
  const isOwn = chatMessage.senderId === 'me';
  const alignment = isOwn ? 'ml-auto' : 'mr-auto';

  // Deleted message
  if (chatMessage.isDeleted) {
    return (
      <div className={`flex flex-col w-3/4 ${alignment}`}>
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
    <div className={`flex flex-col w-3/4 ${alignment}`}>
      {chatMessage.isReply && chatMessage.replyTo && (
        <ChatMessageReplyPreview replyTo={chatMessage.replyTo} />
      )}
      <div
        className={`
          rounded-[2.625rem]
          pt-1
          pr-4
          pb-1
          pl-6
          shadow-sm
          ${isOwn ? 'bg-primary text-primary-foreground' : 'bg-card text-card-foreground'}
        `}
      >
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