import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage } from '@/modules/messaging/types/chatMessage';
import ChatMessageReplyPreview from '@/modules/messaging/components/ChatMessageReplyPreview';
import ChatMessageAttachmentGrid from '@/modules/messaging/components/ChatMessageAttachmentGrid';
import ChatMessageStatusIndicator from '@/modules/messaging/components/ChatMessageStatusIndicator';
import MessageOptions from '@/modules/messaging/components/MessageOptions';
import { useIsMobile } from '@/hooks/use-mobile';
import clsx from 'clsx';
import { formatTimeForMessageItem } from '@/lib/utils';
import { useAppSelector, useAppDispatch } from '@/redux/hook';
import { selectCurrentUser } from '@/redux/api/auth/userSlice';
import { 
  markMessageAsSeen, 
  setReplyToMessage, 
  setEditingMessage, 
  clearEditingMessage,
  deleteMessage,
  editMessage
} from '@/redux/api/messaging/messagingSlice';
import { messagingApi } from '@/redux/api/messaging/messagingApi';
import { useSocket } from '@/context/WebSocketProvider';
import { 
  useDeleteMessageMutation, 
  useEditMessageMutation, 
  useReplyToMessageMutation 
} from '@/redux/api/messaging/messagingApi';
import { appToast } from '@/lib/appToast';
import type { RootState } from '@/redux/store';

export interface ChatMessageItemProps {
  chatMessage: ChatMessage;
  isChatWindow: boolean;
  previousSenderId?: string;
  threadId: string | number;
  threadType?: 'one-on-one' | 'general' | 'property';
}

const fallbackAvatar = 'https://randomuser.me/api/portraits/men/32.jpg';

const HOVER_TIMEOUT = 250; // ms

const ChatMessageItem: React.FC<ChatMessageItemProps> = ({ 
  chatMessage, 
  isChatWindow, 
  previousSenderId, 
  threadId,
  threadType = 'one-on-one',
}) => {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const seenMessages = useAppSelector(state => state.messaging.seenMessages);
  const editingMessage = useAppSelector(state => 
    state.messaging.editingMessage[String(threadId)]
  );
  const { send } = useSocket();
  const isOwn = chatMessage.senderId === user?.id;
  const hasBeenSeen = seenMessages.includes(chatMessage.messageId);
  const alignment = isOwn ? 'justify-end' : 'justify-start';
  const avatarUrl = chatMessage.senderAvatar || fallbackAvatar;
  const showAvatar = chatMessage.senderId !== previousSenderId;
  const isMobile = useIsMobile();
  const itemRef = useRef<HTMLDivElement>(null);
  const optionsBtnRef = useRef<HTMLDivElement>(null);
  const messageRef = useRef<HTMLDivElement>(null);

  const [showOptionsBtn, setShowOptionsBtn] = useState(false);
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const [optionsDirection, setOptionsDirection] = useState<'left' | 'right'>('right');
  const [isHovered, setIsHovered] = useState(false);

  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // API mutations
  const [deleteMessageMutation] = useDeleteMessageMutation();
  const [editMessageMutation] = useEditMessageMutation();
  const [replyToMessageMutation] = useReplyToMessageMutation();

  // Check if message is being edited
  const isEditing = editingMessage?.messageId === chatMessage.messageId;

  // Check if this message is being replied to
  const isBeingRepliedTo = useAppSelector((state: RootState) => {
    const replyState = state.messaging.replyToMessage[String(threadId)];
    return replyState?.messageId === chatMessage.messageId;
  });

  // Message read acknowledgment logic - Intersection Observer with fallback
  useEffect(() => {
    // Only acknowledge messages from others (not your own messages)
    if (isOwn || hasBeenSeen || chatMessage.status === 'read') return;

    let observer: IntersectionObserver | null = null;
    let scrollHandler: (() => void) | null = null;
    let useScrollFallback = false;

    const isIntersectionObserverSupported = 'IntersectionObserver' in window;

    const setupIntersectionObserver = () => {
      if (!isIntersectionObserverSupported) {
        useScrollFallback = true;
        return;
      }

      try {
        observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting && !hasBeenSeen && chatMessage.status !== 'read') {
                // Mark as seen in Redux
                dispatch(markMessageAsSeen({ messageId: chatMessage.messageId, threadId }));
                
                // Update RTK Query cache to decrement unread count
                dispatch(
                  messagingApi.util.updateQueryData(
                    'getChatSummaries',
                    { sender: user?.id || '' },
                    (draft) => {
                      const summaryIndex = draft.result?.findIndex(item => 
                        ('partner' in item ? item.partner : item.groupId) === String(threadId)
                      );
                      
                      if (summaryIndex !== undefined && summaryIndex !== -1 && draft.result) {
                        const summary = draft.result[summaryIndex];
                        if (summary.unreadCount && summary.unreadCount > 0) {
                          summary.unreadCount -= 1;
                        }
                      }
                    }
                  )
                );
                
                // Send WebSocket acknowledgment
                send({
                  action: 'messages_read',
                  payload: { messageIds: [chatMessage.messageId] }
                });
              }
            });
          },
          {
            threshold: 0.5,
            rootMargin: '0px 0px -50px 0px'
          }
        );

        if (messageRef.current) {
          observer.observe(messageRef.current);
        }
      } catch (error) {
        console.warn('Intersection Observer failed, falling back to scroll listener');
        useScrollFallback = true;
      }
    };

    const setupScrollListener = () => {
      if (!useScrollFallback) return;

      scrollHandler = () => {
        if (messageRef.current && !hasBeenSeen && chatMessage.status !== 'read') {
          const rect = messageRef.current.getBoundingClientRect();
          const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
          
          if (isVisible) {
            // Mark as seen in Redux
            dispatch(markMessageAsSeen({ messageId: chatMessage.messageId, threadId }));
            
            // Update RTK Query cache to decrement unread count
            dispatch(
              messagingApi.util.updateQueryData(
                'getChatSummaries',
                { sender: user?.id || '' },
                (draft) => {
                  const summaryIndex = draft.result?.findIndex(item => 
                    ('partner' in item ? item.partner : item.groupId) === String(threadId)
                  );
                  
                  if (summaryIndex !== undefined && summaryIndex !== -1 && draft.result) {
                    const summary = draft.result[summaryIndex];
                    if (summary.unreadCount && summary.unreadCount > 0) {
                      summary.unreadCount -= 1;
                    }
                  }
                }
              )
            );
            
            // Send WebSocket acknowledgment
            send({
              action: 'messages_read',
              payload: { messageIds: [chatMessage.messageId] }
            });
          }
        }
      };

      scrollHandler();
      window.addEventListener('scroll', scrollHandler, { passive: true });
    };

    setupIntersectionObserver();
    
    if (useScrollFallback) {
      setupScrollListener();
    }

    return () => {
      if (observer) {
        observer.disconnect();
      }
      if (scrollHandler) {
        window.removeEventListener('scroll', scrollHandler);
      }
    };
  }, [isOwn, hasBeenSeen, chatMessage.status, chatMessage.messageId, send, dispatch]);



  const handleOptionsToggle = () => {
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

  // Message operation handlers
  const handleReply = () => {
    if (!user?.id) return;
    
    dispatch(setReplyToMessage({
      messageId: chatMessage.messageId,
      content: chatMessage.message,
      senderId: chatMessage.senderId,
      threadId
    }));
    
    setIsOptionsOpen(false);
    // Focus the input after a short delay
    setTimeout(() => {
      const input = document.querySelector('textarea[placeholder*="Reply"]') as HTMLTextAreaElement;
      if (input) input.focus();
    }, 100);
  };

  const handleEdit = () => {
    console.log("edit message", chatMessage.messageId, "is own is", isOwn);
    if (!isOwn) return;
    
    
    dispatch(setEditingMessage({
      messageId: chatMessage.messageId,
      originalContent: chatMessage.message,
      threadId
    }));
    
    setIsOptionsOpen(false);
  };

  const handleDelete = async () => {
    if (!isOwn) return;
    
    try {
      const chatType = threadType === 'one-on-one' ? 'one_to_one' : 'group';
      
      await deleteMessageMutation({
        messageId: chatMessage.messageId,
        chatType,
        deleteForEveryone: true
      }).unwrap();

      // Optimistic update
      dispatch(deleteMessage({
        messageId: chatMessage.messageId,
        threadId,
        deleteForEveryone: true
      }));

      appToast.success('Message deleted successfully');
    } catch (error) {
      appToast.error('Failed to delete message');
      console.error('Delete message error:', error);
    }
    
    setIsOptionsOpen(false);
  };



  // useEffect(() => {
  //   if (!isOptionsOpen) return;
  //   function handleClick(e: MouseEvent) {
  //     if (itemRef.current && !itemRef.current.contains(e.target as Node)) {
  //       setIsOptionsOpen(false);
  //     }
  //   }
  //   document.addEventListener('mousedown', handleClick);
  //   return () => document.removeEventListener('mousedown', handleClick);
  // }, [isOptionsOpen]);
  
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

  // Robust hover handlers
  const handleMouseEnter = () => {
    if (!isMobile) {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
      setIsHovered(true);
    }
  };
  const handleMouseLeave = () => {
    if (!isMobile) {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = setTimeout(() => {
        setIsHovered(false);
        setIsOptionsOpen(false);
      }, HOVER_TIMEOUT);
    }
  };
  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    };
  }, []);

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
    <div
      ref={itemRef}
      className={clsx('flex items-end', alignment, 'relative', !isMobile && 'group')}
    >
      {!isOwn && (showAvatar ? <img src={avatarUrl} alt="avatar" className="w-6 h-6 rounded-full mr-2" /> : <div className="w-6 h-6 mr-2" />)}
      
      <div 
        ref={messageRef}
        onClick={() => {
          if (isMobile) {
            setShowOptionsBtn(true);
          }
        }}
        className={clsx('flex flex-col max-w-4/5 min-w-1/3')}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {chatMessage.repliedTo && (
          <ChatMessageReplyPreview 
            replyTo={chatMessage.repliedTo} 
            isMobile={isMobile} 
            isChatWindow={isChatWindow}
            chatType={threadType === 'one-on-one' ? 'one_to_one' : 'group'}
          />
        )}
        
        <div
          className={clsx(
            'relative shadow-sm break-words transition-opacity duration-200',
            chatMessage.attachments && chatMessage.attachments.length > 0
              ? 'p-2 rounded-[0.75rem]'
              : isMobile || isChatWindow
                ? 'text-[0.875rem] rounded-[1.5rem] px-3 pt-2 pb-1'
                : 'text-[1rem] rounded-[2.625rem] px-3 pt-2 pb-1',
            isOwn ? 'bg-primary text-primary-foreground' : 'bg-custom-hsl-233 text-card-foreground',
            // Visual feedback for reply and edit states
            (isBeingRepliedTo || isEditing) && 'opacity-60'
          )}
        >
          
          <div 
            ref={optionsBtnRef} 
            className={clsx(
              'absolute top-1/2 -translate-y-1/2 z-10', 
              isOwn ? 'left-0 -translate-x-full' : 'right-0 translate-x-full', 
              isMobile ? (showOptionsBtn ? 'flex' : 'hidden') : (isHovered ? 'flex' : 'hidden')
            )}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            <MessageOptions
              direction={optionsDirection}
              isOpen={isOptionsOpen}
              onToggle={handleOptionsToggle}
              onClose={() => setIsOptionsOpen(false)}
              onReply={handleReply}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </div>
          
          <ChatMessageAttachmentGrid attachments={chatMessage.attachments || []} />
          
          {/* Visual indicators for reply and edit states */}
          {(isBeingRepliedTo || isEditing) && (
            <div className="absolute -top-2 -right-2 z-20">
              <div className={clsx(
                'px-2 py-1 rounded-full text-xs font-medium shadow-sm',
                isBeingRepliedTo 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-green-500 text-white'
              )}>
                {isBeingRepliedTo ? 'Replying' : 'Editing'}
              </div>
            </div>
          )}
          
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