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
  // ... (no changes to state or refs)
  const itemRef = useRef<HTMLDivElement>(null);
  const optionsBtnRef = useRef<HTMLDivElement>(null);
  const [showOptionsBtn, setShowOptionsBtn] = useState(false);
  const [optionsDirection, setOptionsDirection] = useState<'left' | 'right'>('right');
  const [showEllipsis, setShowEllipsis] = useState(false);


  // ... (no changes to hooks or handlers) ...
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

  const handleShowEllipsis = () => {
    if (optionsBtnRef.current) {
      const btnRect = optionsBtnRef.current.getBoundingClientRect();
      const chatWindow = document.querySelector('.chat-window');
      const containerRect = chatWindow instanceof HTMLElement ? chatWindow.getBoundingClientRect() : document.body.getBoundingClientRect();
      const spaceLeft = btnRect.left - containerRect.left;
      const spaceRight = containerRect.right - btnRect.right;
      setOptionsDirection(spaceLeft > spaceRight ? 'left' : 'right');
    }
  };


  // ... (no changes to Deleted or System messages) ...
  if (chatMessage.isDeleted) {
    return (
      <div className={clsx('flex items-end', alignment, 'relative')} ref={itemRef}>
        {!isOwn && (showAvatar ? <img src={avatarUrl} alt="avatar" className="w-6 h-6 rounded-full mr-2" /> : <div className="w-6 h-6 mr-2" />)}
        <div className={clsx('flex flex-col max-w-4/5 min-w-1/3')}>
          <div className={clsx('relative shadow-sm break-words bg-surface-2 rounded-[0.75rem] text-card-foreground', isChatWindow ? 'text-[0.75rem]' : 'text-[1rem]', 'pt-2 pb-5 px-3')}>
            <span className="italic text-xs text-muted-foreground">This message was deleted</span>
            <div className="flex items-center gap-2 absolute bottom-1 right-3 text-xs text-muted-foreground">
              <span>{chatMessage.time}</span>
            </div>
          </div>
        </div>
        {isOwn && (showAvatar ? <img src={avatarUrl} alt="avatar" className="w-6 h-6 rounded-full ml-2" /> : <div className="w-6 h-6 ml-2" />)}
      </div>
    );
  }

  if (chatMessage.isSystem) {
    return (
      <div className="flex flex-col w-3/4 items-center my-2">
        <span className="italic text-xs text-muted-foreground">This message was deleted</span>
        <span className="text-xs text-muted-foreground mt-1">{chatMessage.time}</span>
      </div>
    );
  }

  // ===== CORE CHANGE STARTS HERE =====

  // 1. Define the timestamp as an INLINE element. This is the key.
  // `inline-flex` makes its children layout nicely while the element itself is inline.
  // `whitespace-nowrap` ensures the timestamp content never breaks onto two lines.
  const TimeStamp = ({ isVisible = true }) => (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 text-xs whitespace-nowrap ml-2", // ml-2 adds space between text and time
        isOwn ? "text-gray-200" : "text-muted-foreground",
        !isVisible && "invisible" // The utility to hide the spacer
      )}
    >
      <span className='text-[0.6rem]'>{chatMessage.editedAt ? 'Edited' : ''}</span>
      <span>{chatMessage.time}</span>
      {isOwn && <ChatMessageStatusIndicator status={chatMessage.status} />}
    </span>
  );

  return (
    <div
      className={clsx('flex max-w items-end', alignment, 'relative', !isMobile && 'group')}
      ref={itemRef}
      onClick={() => { if (isMobile) setShowOptionsBtn(true); }}
    >
      {!isOwn && (showAvatar ? <img src={avatarUrl} alt="avatar" className="w-6 h-6 rounded-full mr-2" /> : <div className="w-6 h-6 mr-2" />)}
      
      <div className={clsx('flex flex-col max-w-4/5 min-w-1/3')}>
        {chatMessage.isReply && chatMessage.replyTo && (
          <ChatMessageReplyPreview replyTo={chatMessage.replyTo} />
        )}
        <div
          className={clsx(
            'relative shadow-sm break-words',
            isChatWindow ? 'text-[0.75rem] rounded-[1.5rem]' : 'text-[1rem] rounded-[2.625rem]',
            isOwn ? 'bg-primary text-primary-foreground' : 'bg-custom-hsl-233 text-card-foreground',
            'px-3 pt-2 pb-1'
          )}
        >
          {/* Options button is unchanged */}
          <div ref={optionsBtnRef} className={clsx('absolute top-1/2 -translate-y-1/2 z-10', isOwn ? 'left-0 -translate-x-full' : 'right-0 translate-x-full', isMobile ? (showOptionsBtn ? 'flex' : 'hidden') : 'hidden group-hover:flex')} onClick={handleShowEllipsis}>
            <MessageOptions direction={optionsDirection} />
          </div>
          
          <ChatMessageAttachmentGrid attachments={chatMessage.attachments || []} />
          
          {/* 2. The container for our text and timestamp. */}
          {/* `relative` is needed for the absolute positioning of the visible timestamp. */}
          <div className="relative">
            {/* 3. The content and the INVISIBLE spacer are rendered together to calculate the correct size and wrapping. */}
            <p className="whitespace-pre-wrap">
              {chatMessage.content}
              <TimeStamp isVisible={false} />
            </p>
            
            {/* 4. The VISIBLE timestamp is absolutely positioned into the bottom right corner of the container. */}
            <div className="absolute bottom-0 right-0">
              <TimeStamp isVisible={true} />
            </div>
          </div>
        </div>
      </div>
      
      {isOwn && (showAvatar ? <img src={avatarUrl} alt="avatar" className="w-6 h-6 rounded-full ml-2" /> : <div className="w-6 h-6 ml-2" />)}
    </div>
  );
};

export default ChatMessageItem;