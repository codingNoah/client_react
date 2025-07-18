import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage } from '@/modules/messaging/types/chatMessage';
import ChatMessageReplyPreview from '@/modules/messaging/components/ChatMessageReplyPreview';
import ChatMessageAttachmentGrid from '@/modules/messaging/components/ChatMessageAttachmentGrid';
import ChatMessageStatusIndicator from '@/modules/messaging/components/ChatMessageStatusIndicator';
import MessageOptions from '@/modules/messaging/components/MessageOptions';
import { useIsMobile } from '@/hooks/use-mobile';
import clsx from 'clsx';

export interface ChatMessageItemProps {
  chatMessage: ChatMessage;
  isChatWindow: boolean;
  previousSenderId?: string;
}

const fallbackAvatar = 'https://randomuser.me/api/portraits/men/32.jpg';

const ChatMessageItem: React.FC<ChatMessageItemProps> = ({ chatMessage, isChatWindow, previousSenderId }) => {
  const isOwn = chatMessage.senderId === 'me';
  const alignment = isOwn ? 'justify-end' : 'justify-start';
  const avatarUrl = chatMessage.senderAvatar || fallbackAvatar;
  const showAvatar = chatMessage.senderId !== previousSenderId;
  const isMobile = useIsMobile();
  const [showEllipsis, setShowEllipsis] = useState(false);
  const itemRef = useRef<HTMLDivElement>(null);
  const [optionsDirection, setOptionsDirection] = useState<'left' | 'right'>('right');
  const optionsBtnRef = useRef<HTMLDivElement>(null);
  const [showOptionsBtn, setShowOptionsBtn] = useState(false);

  // For mobile: show ellipsis on tap, hide on outside tap
  useEffect(() => {
    if (!isMobile || !showEllipsis) return;
    function handleClick(e: MouseEvent) {
      if (itemRef.current && !itemRef.current.contains(e.target as Node)) {
        setShowEllipsis(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [isMobile, showEllipsis]);

  // For mobile: show options button on tap, hide on outside tap
  useEffect(() => {
    if (!isMobile || !showOptionsBtn) return;
    function handleClick(e: MouseEvent) {
      if (itemRef.current && !itemRef.current.contains(e.target as Node)) {
        setShowOptionsBtn(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [isMobile, showOptionsBtn]);

  // Smart positioning for MessageOptions
  const handleShowEllipsis = () => {
    if (optionsBtnRef.current) {
      const btnRect = optionsBtnRef.current.getBoundingClientRect();
      const chatWindow = document.querySelector('.chat-window');
      const containerRect = chatWindow instanceof HTMLElement ? chatWindow.getBoundingClientRect() : document.body.getBoundingClientRect();
      const spaceLeft = btnRect.left - containerRect.left;
      const spaceRight = containerRect.right - btnRect.right;
      setOptionsDirection(spaceLeft > spaceRight ? 'right' : 'left');
    }
  };


  // Deleted message
  if (chatMessage.isDeleted) {
    return (
      <div
        className={clsx('flex items-end', alignment, 'relative')}
        ref={itemRef}
      >
        {/* Avatar for received */}
        {!isOwn && (
          showAvatar ? (
            <img src={avatarUrl} alt="avatar" className="w-6 h-6 rounded-full mr-2" />
          ) : (
            <div className="w-6 h-6 mr-2" />
          )
        )}
        <div className={clsx('flex flex-col max-w-4/5 min-w-1/3')}>
          <div
            className={clsx(
              'relative shadow-sm break-words bg-surface-2 rounded-[0.75rem] text-card-foreground',
              isChatWindow ? 'text-[0.75rem]' : 'text-[1rem]',
              'pt-2 pb-5 px-3'
            )}
          >
            <span className="italic text-xs text-muted-foreground">This message was deleted</span>
            {/* Timestamp at bottom right, overlaying the bubble */}
            <div className="flex items-center gap-2 absolute bottom-1 right-3 text-xs text-muted-foreground">
              <span>{chatMessage.time}</span>
            </div>
          </div>
        </div>
        {/* Avatar for sent */}
        {isOwn && (
          showAvatar ? (
            <img src={avatarUrl} alt="avatar" className="w-6 h-6 rounded-full ml-2" />
          ) : (
            <div className="w-6 h-6 ml-2" />
          )
        )}
      </div>
    );
  }

  // System message
  if (chatMessage.isSystem) {
    return (
      <div className="flex flex-col w-3/4 items-center my-2">
        <span className="italic text-xs text-muted-foreground">This message was deleted</span>
        <span className="text-xs text-muted-foreground mt-1">{chatMessage.time}</span>
      </div>
    );
  }

  return (
    <div
      className={clsx('flex max-w items-end', alignment, 'relative', !isMobile && 'group')}
      ref={itemRef}
      onClick={() => {
        if (isMobile) setShowOptionsBtn(true);
      }}
    >
      {/* Avatar for received */}
      {!isOwn && (
        showAvatar ? (
          <img src={avatarUrl} alt="avatar" className="w-6 h-6 rounded-full mr-2" />
        ) : (
          <div className="w-6 h-6 mr-2" />
        )
      )}
      <div className={clsx('flex flex-col max-w-4/5 min-w-1/3')}>
        {chatMessage.isReply && chatMessage.replyTo && (
          <ChatMessageReplyPreview replyTo={chatMessage.replyTo} />
        )}
        <div
          className={clsx(
            'relative shadow-sm break-words',
            isChatWindow ? 'text-[0.75rem] rounded-[1.5rem]' : 'text-[1rem] rounded-[2.625rem] ',
            isOwn ? 'bg-primary text-primary-foreground' : 'bg-custom-hsl-233 text-card-foreground',
            'pt-2 pb-5 px-3'
          )}
        >
          {/* Message options - inside bubble, vertically centered, opposite avatar */}
          <div
            ref={optionsBtnRef}
            className={clsx(
              'absolute top-1/2 -translate-y-1/2 z-10',
              isOwn ? 'left-0 -translate-x-full' : 'right-0 translate-x-full',
              isMobile
                ? showOptionsBtn
                  ? 'flex'
                  : 'hidden'
                : 'hidden group-hover:flex'
            )}
            onClick={handleShowEllipsis}
          >
            <MessageOptions direction={optionsDirection} messageRef={itemRef} />
          </div>
          <ChatMessageAttachmentGrid attachments={chatMessage.attachments || []} />
          {chatMessage.content}
          {/* Timestamp and status at bottom right, overlaying the bubble */}
          <div className={clsx(
            "flex items-center gap-2 absolute bottom-1 right-3 text-xs",
            isOwn ? "text-gray-200" : "text-muted-foreground"  
          )}>
            <span className='text-[0.6rem]'>{chatMessage.editedAt ? 'Edited' : ''}</span>
            <span>{chatMessage.time}</span>
            <ChatMessageStatusIndicator status={chatMessage.status} />
          </div>
        </div>
      </div>
      {/* Avatar for sent */}
      {isOwn && (
        showAvatar ? (
          <img src={avatarUrl} alt="avatar" className="w-6 h-6 rounded-full ml-2" />
        ) : (
          <div className="w-6 h-6  ml-2" />
        )
      )}
    </div>
  );
};

export default ChatMessageItem; 