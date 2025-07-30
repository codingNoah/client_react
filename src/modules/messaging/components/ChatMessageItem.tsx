import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage } from '@/modules/messaging/types/chatMessage';
import ChatMessageReplyPreview from '@/modules/messaging/components/ChatMessageReplyPreview';
import ChatMessageAttachmentGrid from '@/modules/messaging/components/ChatMessageAttachmentGrid';
import ChatMessageStatusIndicator from '@/modules/messaging/components/ChatMessageStatusIndicator';
import MessageOptions from '@/modules/messaging/components/MessageOptions';
import { useIsMobile } from '@/hooks/use-mobile';
import clsx from 'clsx';
import { formatTimeForMessageItem } from '@/lib/utils';
import { useAppSelector } from '@/redux/hook';
import { selectCurrentUser } from '@/redux/api/auth/userSlice';


export interface ChatMessageItemProps {
  chatMessage: ChatMessage;
  isChatWindow: boolean;
  previousSenderId?: string;
}

const fallbackAvatar = 'https://randomuser.me/api/portraits/men/32.jpg';

const ChatMessageItem: React.FC<ChatMessageItemProps> = ({ chatMessage, isChatWindow, previousSenderId }) => {
  const user = useAppSelector(selectCurrentUser);
  const isOwn = chatMessage.senderId === user?.id;
  const alignment = isOwn ? 'justify-end' : 'justify-start';
  const avatarUrl = chatMessage.senderAvatar || fallbackAvatar;
  const showAvatar = chatMessage.senderId !== previousSenderId;
  const isMobile = useIsMobile();
  const itemRef = useRef<HTMLDivElement>(null);
  const optionsBtnRef = useRef<HTMLDivElement>(null);

  // State for mobile button visibility and options menu
  const [showOptionsBtn, setShowOptionsBtn] = useState(false);
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const [optionsDirection, setOptionsDirection] = useState<'left' | 'right'>('right');

  // REFACTOR: Removed `showEllipsis` state and `hideTimeoutRef` as they are no longer needed.

  const handleOptionsToggle = () => {
    // Only calculate direction when we are about to OPEN the menu
    if (!isOptionsOpen && optionsBtnRef.current) {
      const btnRect = optionsBtnRef.current.getBoundingClientRect();
      const chatWindow = document.querySelector('.chat-window');
      const containerRect = chatWindow instanceof HTMLElement ? chatWindow.getBoundingClientRect() : document.body.getBoundingClientRect();
      const spaceLeft = btnRect.left - containerRect.left;
      const spaceRight = containerRect.right - btnRect.right;
      setOptionsDirection(spaceLeft > spaceRight ? 'left' : 'right');
    }
    setIsOptionsOpen(prev => !prev);
  };

  // This effect now only handles clicks outside the message item to close the menu.
  // It's much simpler.
  useEffect(() => {
    if (!isOptionsOpen) return;
    function handleClick(e: MouseEvent) {
      if (itemRef.current && !itemRef.current.contains(e.target as Node)) {
        setIsOptionsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [isOptionsOpen]);
  
  // Mobile-specific logic remains unchanged.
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


  if (chatMessage.deletedAt) {
    return (
      <div className={clsx('flex items-end', alignment, 'relative')} ref={itemRef}>
        {!isOwn && (showAvatar ? <img src={avatarUrl} alt="avatar" className="w-6 h-6 rounded-full mr-2" /> : <div className="w-6 h-6 mr-2" />)}
        <div className={clsx('flex flex-col max-w-4/5 min-w-1/3')}>
          <div className={clsx('relative shadow-sm break-words bg-surface-2 dark:bg-custom-hsl-233 rounded-[0.75rem] text-card-foreground', isChatWindow ? 'text-[0.875rem]' : 'text-[1rem]', 'pt-2 pb-5 px-3')}>
            <span className="italic text-xs text-muted-foreground">This message was deleted</span>
            <div className="flex items-center gap-2 absolute bottom-1 right-3 text-xs text-muted-foreground">
              <span>{formatTimeForMessageItem(chatMessage.timestamp)}</span>
            </div>
          </div>
        </div>
        {isOwn && (showAvatar ? <img src={avatarUrl} alt="avatar" className="w-6 h-6 rounded-full ml-2" /> : <div className="w-6 h-6 ml-2" />)}
      </div>
    );
  }

  if (chatMessage.isSystem) {
    return (
      <div className="flex w-full items-center justify-center my-4">
        <div className="flex items-center gap-2 bg-[#e4e6eb] dark:bg-[#3a3b3c] rounded-full px-4 py-1 shadow-sm">
          <span className="text-xs text-[#65676b] dark:text-[#b0b3b8] font-medium">
            {chatMessage.message || "System message"}
          </span>
          <span className="text-[0.7rem] text-[#8a8d91] dark:text-[#b0b3b8] ml-2">
            {formatTimeForMessageItem(chatMessage.timestamp)}
          </span>
        </div>
      </div>
    );
  }

  const TimeStamp = ({ isVisible = true }) => (
    <span className={clsx("inline-flex italic items-center gap-1.5 text-xs whitespace-nowrap ml-2", isOwn ? "text-gray-200" : "text-muted-foreground", !isVisible && "invisible")}>
      <span className='text-[0.6rem]'>{chatMessage.editedAt ? 'Edited' : ''}</span>
      <span>{formatTimeForMessageItem(chatMessage.timestamp)}</span>
      {isOwn && <ChatMessageStatusIndicator status={chatMessage.status} />}
    </span>
  );

  return (
    // IMPROVEMENT: Added `group` class here. This is the parent for the hover effect.
    // The onMouseLeave now cleanly closes the options menu when leaving the entire message area.
    <div
      ref={itemRef}
      className={clsx('flex items-end', alignment, 'relative', !isMobile && 'group')}
      onMouseLeave={() => {
        if (!isMobile) {
          setIsOptionsOpen(false);
        }
      }}
    >
      {!isOwn && (showAvatar ? <img src={avatarUrl} alt="avatar" className="w-6 h-6 rounded-full mr-2" /> : <div className="w-6 h-6 mr-2" />)}
      
      {/* IMPROVEMENT: Removed onMouseEnter/onMouseLeave from this inner div. 
          The parent `itemRef` div now handles all hover-related logic. */}
      <div 
        onClick={() => {
          if (isMobile) {
            setShowOptionsBtn(true);
          }
        }}
        className={clsx('flex flex-col max-w-4/5 min-w-1/3')}
      >
        {chatMessage.repliedTo && (<ChatMessageReplyPreview replyTo={chatMessage.repliedTo} isMobile={isMobile} isChatWindow={isChatWindow} />)}
        <div
          className={clsx(
            'relative shadow-sm break-words',
            chatMessage.attachments && chatMessage.attachments.length > 0
              ? 'p-2 rounded-[0.75rem]'
              : isMobile || isChatWindow
                ? 'text-[0.875rem] rounded-[1.5rem] px-3 pt-2 pb-1'
                : 'text-[1rem] rounded-[2.625rem] px-3 pt-2 pb-1',
            isOwn ? 'bg-primary text-primary-foreground' : 'bg-custom-hsl-233 text-card-foreground'
          )}
        >
          {/* IMPROVEMENT: The logic for showing the button is now much simpler.
              - On Desktop (`!isMobile`): It's hidden by default and shown via `group-hover:flex`.
              - On Mobile (`isMobile`): It's shown based on the `showOptionsBtn` state.
          */}
          <div 
            ref={optionsBtnRef} 
            className={clsx(
              'absolute top-1/2 -translate-y-1/2 z-10', 
              isOwn ? 'left-0 -translate-x-full' : 'right-0 translate-x-full', 
              isMobile ? (showOptionsBtn ? 'flex' : 'hidden') : 'hidden group-hover:flex'
            )}
            // IMPROVEMENT: No longer need onMouseEnter/onMouseLeave here. The parent `group` handles it.
          >
            <MessageOptions
              direction={optionsDirection}
              isOpen={isOptionsOpen}
              onToggle={handleOptionsToggle}
              onClose={() => setIsOptionsOpen(false)}
            />
          </div>
          
          <ChatMessageAttachmentGrid attachments={chatMessage.attachments || []} />
          
          <div className="relative">
            <p className="whitespace-pre-wrap">
              {chatMessage.message}
              <TimeStamp isVisible={false} />
            </p>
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