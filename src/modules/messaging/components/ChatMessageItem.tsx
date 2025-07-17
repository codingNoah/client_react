import React from 'react';
import type { ChatMessage } from '@/modules/messaging/types/chatMessage';
import ChatMessageReplyPreview from '@/modules/messaging/components/ChatMessageReplyPreview';
import ChatMessageAttachmentGrid from '@/modules/messaging/components/ChatMessageAttachmentGrid';
import ChatMessageStatusIndicator from '@/modules/messaging/components/ChatMessageStatusIndicator';
import clsx from 'clsx';


export interface ChatMessageItemProps {
  chatMessage: ChatMessage;
  isChatWindow: boolean;
}

const ChatMessageItem: React.FC<ChatMessageItemProps> = ({ chatMessage, isChatWindow }) => {
  const isOwn = chatMessage.senderId === 'me';
  const alignment = isOwn ? 'ml-auto' : 'mr-auto';

  // Deleted message
  if (chatMessage.isDeleted) {
    return (
      <div className={clsx('flex flex-col w-3/4', alignment)}>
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
    <div className={clsx('flex flex-col w-4/5', alignment)}>
      {chatMessage.isReply && chatMessage.replyTo && (
        <ChatMessageReplyPreview replyTo={chatMessage.replyTo} />
      )}
      <div
        className={clsx(
          'relative shadow-sm break-words',
          isChatWindow ? 'text-[0.75rem] rounded-[1.5rem]' : 'text-[1rem] rounded-[2.625rem]',
          isOwn ? 'bg-primary text-primary-foreground pr-4' : 'bg-card text-card-foreground',
          'pt-1 pb-1 pl-6'
        )}
      >
        <ChatMessageAttachmentGrid attachments={chatMessage.attachments || []} />
        {chatMessage.content}
        {chatMessage.editedAt && (
          <span
            className="absolute -top-3 right-3 text-xs italic text-primary px-1 rounded z-10"
          >
            edited
          </span>
        )}
        {/* Timestamp and status at bottom right, overlaying the bubble */}
        <div className="flex items-center gap-2 absolute bottom-1 right-3 text-xs text-gray-200">
          <span>{chatMessage.time}</span>
          <ChatMessageStatusIndicator status={chatMessage.status} />
        </div>
      </div>
    </div>
  );
};

export default ChatMessageItem; 