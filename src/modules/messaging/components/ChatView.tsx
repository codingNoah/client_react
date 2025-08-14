import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ChatViewHeader from "@/modules/messaging/components/ChatViewHeader";
import ChatInput from "@/modules/messaging/components/ChatInput";
import MessageActionPanel from "@/modules/messaging/components/MessageActionPanel";
import { nanoid } from '@reduxjs/toolkit';
import ChatMessageList from "@/modules/messaging/components/ChatMessageList";
import { useLazyGetOneToOneChatsQuery, useSendOneToOneMessageMutation, useLazyGetGroupMessagesQuery, useSendGroupMessageMutation, useReplyToMessageMutation, useEditMessageMutation, useGetChatSummariesQuery } from "@/redux/api/messaging/messagingApi";
import { appendMessageToThread, setMessagesForThread, clearMessagesForThread, prependMessages, updateMessageStatus, editMessage } from "@/redux/api/messaging/messagingSlice";
import type { RootState } from "@/redux/store";
import type { Thread } from "@/modules/messaging/types/thread";
import type { ChatMessage } from "@/modules/messaging/types/chatMessage";
import { concatIdsWithHash, getOtherIdFromHashPair } from "@/lib/utils";
import type { PaginatedMessages } from '@/redux/api/messaging/messagingApi';
import { transformMessageToChatMessage } from '@/lib/messageTransformer';
import { messagingApi } from '@/redux/api/messaging/messagingApi';
import { appToast } from '@/lib/appToast';
import { selectCurrentUser } from '@/redux/api/auth/userSlice';


interface ChatViewProps {
  thread: Thread;
  onBack: () => void;
  isMobile: boolean;
  onMinimize?: () => void;
  isChatWindow: boolean;
}

const ChatView: React.FC<ChatViewProps> = ({ thread, onBack, isMobile, onMinimize, isChatWindow }) => {
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);


  const [cursor, setCursor] = useState<{ chatId: string; messageId: string } | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const [triggerGetMessages, { isFetching }] = thread.type === 'one-on-one' 
    ? useLazyGetOneToOneChatsQuery() 
    : useLazyGetGroupMessagesQuery();

  const loadMessages = useCallback(async (currentCursor: typeof cursor, isInitialLoad = false) => {
      
    if (isFetching || (!hasMore && !isInitialLoad)) return;

    const queryArgs = {
      senderId: user?.id || '',
      recipientId: thread.id, // Or groupId for groups
      groupId: thread.id,
      limit: 20,
      chatId: currentCursor?.chatId,
      messageId: currentCursor?.messageId,
    };
    
    try {
      const response = await triggerGetMessages(queryArgs as any).unwrap() as PaginatedMessages; 
      
      // --- Transform the raw messages before dispatching ---
      const rawMessages = response.messages || [];
      const transformedMessages = rawMessages.map(transformMessageToChatMessage);

      const nextCursor = response.lastEvaluatedKey || null;
      
      if (currentCursor) {
        dispatch(prependMessages({ threadId: thread.id, messages: transformedMessages }));
      } else {
        dispatch(setMessagesForThread({ threadId: thread.id, messages: transformedMessages }));
      }

      setCursor(nextCursor);
      setHasMore(!!nextCursor);
    } catch (err) {
      console.error('Failed to fetch messages:', err);
      setHasMore(false);
    }
  }, [thread.id, thread.type, triggerGetMessages, dispatch, isFetching, hasMore, user?.id]);
  
 
  useEffect(() => {
      
    setCursor(null);
    setHasMore(true);
    
    loadMessages(null, true);
    return () => {

      if (isChatWindow) {
        dispatch(clearMessagesForThread({ threadId: thread.id }));
      }
    };
  }, [thread.id, isChatWindow, dispatch]);

  const messages = useSelector((state: RootState) => {
    const openChat = state.messaging.openChats.find(c => c.thread.id === thread.id);
    if (openChat) {
      return openChat.thread.messages ?? [];
    }

    const mobileChat = state.messaging.activeMobileChat;
    if (mobileChat && mobileChat.id === thread.id) {
      return mobileChat.messages ?? [];
    }

    // Check for selectedModalThread (InboxModal case)
    const selectedModalThread = state.messaging.selectedModalThread;
    if (selectedModalThread && selectedModalThread.id === thread.id) {
      return selectedModalThread.messages ?? [];
    }
    
    return []; 
  });

  // Pull unread count from chat summaries cache
  const { data: chatSummariesData } = useGetChatSummariesQuery(
    { sender: user?.id || '' },
    { skip: !user?.id }
  );

  const unreadCount = React.useMemo(() => {
    if (!chatSummariesData?.result) return 0;
    const otherId = thread.type === 'one-on-one' ? getOtherIdFromHashPair(user?.id || '', thread.id) : undefined;
    const summary = chatSummariesData.result.find((item: any) =>
      'groupId' in item ? item.groupId === String(thread.id) : item.partner === String(otherId)
    ) as any | undefined;
    return summary?.unreadCount || 0;
  }, [chatSummariesData?.result, thread.id, thread.type, user?.id]);

  // Determine the first unread inbound message to scroll to
  const initialScrollToMessageId = React.useMemo(() => {
    if (!messages || messages.length === 0 || !user?.id) return undefined;
    // Messages are sorted chronologically ascending
    const idx = messages.findIndex(m => m.senderId !== user.id && m.status !== 'read');
    return idx >= 0 ? messages[idx].messageId : undefined;
  }, [messages, user?.id]);

  // Get reply and edit state for this thread
  const replyToMessage = useSelector((state: RootState) => 
    state.messaging.replyToMessage[String(thread.id)]
  );
  const editingMessage = useSelector((state: RootState) => 
    state.messaging.editingMessage[String(thread.id)]
  );

  const [sendOneToOneMessageMutation] = useSendOneToOneMessageMutation();
  const [sendGroupMessageMutation] = useSendGroupMessageMutation();
  const [replyToMessageMutation] = useReplyToMessageMutation();
  const [editMessageMutation] = useEditMessageMutation();

 

  const handleSendMessage = async (text: string) => {
    // Handle edit message first (don't create new message)
    if (editingMessage) {
      try {
        const chatType = thread.type === 'one-on-one' ? 'one_to_one' : 'group';
        
        await editMessageMutation({
          chatId: chatType === 'one_to_one' ? concatIdsWithHash(user?.id || '', thread.id) : thread.id,
          messageId: editingMessage.messageId,
          newContent: text,
          chatType
        }).unwrap();

        // Optimistic update
        dispatch(editMessage({
          messageId: editingMessage.messageId,
          newContent: text,
          threadId: thread.id
        }));

        appToast.success('Message edited successfully');
        console.log("edited message", editingMessage.messageId);
      } catch (error) {
        appToast.error('Failed to edit message');
        console.error("Failed to edit message:", error);
      }
      return; // Exit early for edit messages
    }

    // Handle reply message
    if (replyToMessage) {
      const tempMessageId = nanoid();
      const newMessage: ChatMessage = {
        chatId: thread.id,
        senderId: user?.id || '',
        messageId: tempMessageId,
        recipientId: thread.id,
        message: text,
        timestamp: new Date().getTime(),
        status: "pending",
        repliedTo: replyToMessage?.messageId, // Add repliedTo field if this is a reply
      };
      dispatch(appendMessageToThread({ threadId: thread.id, message: newMessage }));
      
      try {
        const chatType = thread.type === 'one-on-one' ? 'one_to_one' : 'group';
        const response = await replyToMessageMutation({
          parentMessageId: replyToMessage.messageId,
          content: text,
          chatType,
          senderId: user?.id || '',
          recipientId: thread.type === 'one-on-one' ? getOtherIdFromHashPair(user?.id || '', thread.id) : undefined,
          groupId: thread.type !== 'one-on-one' ? thread.id : undefined,
        }).unwrap();
        
        // Update the message with the real messageId from server response
        if (response && response.messageId) {
          dispatch(updateMessageStatus({ 
            messageId: tempMessageId, 
            status: "sent",
            newMessageId: response.messageId,
            threadId: thread.id
          }));
        } else {
          dispatch(updateMessageStatus({ messageId: tempMessageId, status: "sent", threadId: thread.id }));
        }
        
        console.log("sent reply message", replyToMessage.messageId);
      } catch (error) {
        console.error("Failed to send reply message:", error);
        dispatch(updateMessageStatus({ messageId: tempMessageId, status: "failed", threadId: thread.id }));
      }
      return; // Exit early for reply messages
    }

    // Handle normal message
    let tempMessageId = nanoid();
    const newMessage: ChatMessage = {
      chatId: thread.id,
      senderId: user?.id || '',
      messageId: tempMessageId,
      recipientId: thread.id,
      message: text,
      timestamp: new Date().getTime(),
      status: "pending",
    };
    dispatch(appendMessageToThread({ threadId: thread.id, message: newMessage }));
    
    if (thread.type === "one-on-one") {
      try {
        const response = await sendOneToOneMessageMutation({ 
          sender: user?.id || '', 
          recipient: getOtherIdFromHashPair(user?.id || '', thread.id), 
          message: text 
        }).unwrap();
        
        // Update the message with the real messageId from server response
        if (response && response.messageId) {
          
          dispatch(updateMessageStatus({ 
            messageId: tempMessageId, 
            status: "sent",
            newMessageId: response.messageId, // Pass the real messageId
            threadId: thread.id
          }));
        } else {
          dispatch(updateMessageStatus({ messageId: tempMessageId, status: "sent", threadId: thread.id }));
        }

        tempMessageId = response.messageId;

        // Update RTK Query cache with new last message
        if (user?.id) {
          (dispatch as any)(
            messagingApi.util.updateQueryData(
              'getChatSummaries',
              { sender: user.id },
              (draft) => {
                const summaryIndex = draft.result?.findIndex(item => 
                  ('partner' in item ? item.partner : item.groupId) === String(getOtherIdFromHashPair(user.id, thread.id))
                );
                
                if (summaryIndex !== undefined && summaryIndex !== -1 && draft.result) {
                  const summary = draft.result[summaryIndex];
                  summary.lastMessage = text;
                  summary.lastMessageTimestamp = newMessage.timestamp;
                  summary.lastMessageId = tempMessageId;
                  summary.lastMessageStatus = "sent";
                  
                  // Move to top (most recent)
                  const updatedSummary = draft.result.splice(summaryIndex, 1)[0];
                  draft.result.unshift(updatedSummary);
                }
              }
            )
          );
        }
        
        console.log("sent one to one message", getOtherIdFromHashPair(user?.id || '', thread.id));
      } catch (error) {
        console.error("Failed to send message:", error);
        dispatch(updateMessageStatus({ messageId: tempMessageId, status: "failed", threadId: thread.id }));
      }
    } else {
      try {
        const response = await sendGroupMessageMutation({ groupId: thread.id, content: text }).unwrap();
        
        // Update the message with the real messageId from server response
        if (response && response.messageId) {
          dispatch(updateMessageStatus({ 
            messageId: tempMessageId, 
            status: "sent",
            newMessageId: response.messageId, // Pass the real messageId
            threadId: thread.id
          }));
        } else {
          dispatch(updateMessageStatus({ messageId: tempMessageId, status: "sent", threadId: thread.id }));
        }

        // Update RTK Query cache with new last message
        if (user?.id) {
          (dispatch as any)(
            messagingApi.util.updateQueryData(
              'getChatSummaries',
              { sender: user.id },
              (draft) => {
                const summaryIndex = draft.result?.findIndex(item => 
                  ('partner' in item ? item.partner : item.groupId) === String(thread.id)
                );
                
                if (summaryIndex !== undefined && summaryIndex !== -1 && draft.result) {
                  const summary = draft.result[summaryIndex];
                  summary.lastMessage = text;
                  summary.lastMessageTimestamp = newMessage.timestamp;
                  
                  // Move to top (most recent)
                  const updatedSummary = draft.result.splice(summaryIndex, 1)[0];
                  draft.result.unshift(updatedSummary);
                }
              }
            )
          );
        }
        
        console.log("sent group message", thread.id);
      } catch (error) {
        console.error("Failed to send group message:", error);
        dispatch(updateMessageStatus({ messageId: tempMessageId, status: "failed", threadId: thread.id }));
      }
    }
  };
  
  const chatInputRef = React.useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    chatInputRef.current?.focus();
  }, [thread?.id]);

  return (
    <div className={` bg-card flex h-full w-full flex-col ${isMobile ? 'rounded-tl-[1rem] rounded-tr-[1rem]' : ''}  ${isChatWindow ? 'rounded-tr-[1rem] rounded-tl-[1rem]' : ''}`}>
      <ChatViewHeader
        thread={thread}
        isMobile={isMobile}
        onBack={onBack}
        onMinimize={onMinimize}
      />
      <div className="flex-1 min-h-0">
        <div className="relative h-full">
          <ChatMessageList
            isChatWindow={isChatWindow}
            chatMessages={messages}
            isLoading={isFetching}
            hasMore={hasMore}
            onLoadMore={() => loadMessages(cursor)}
            threadId={thread.id}
            threadType={thread.type}
            isEditing={!!editingMessage}
            isReplying={!!replyToMessage}
            initialScrollToMessageId={initialScrollToMessageId}
          />

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => {
                const anchor = document.getElementById(`latest-anchor-${thread.id}`);
                if (anchor) {
                  anchor.scrollIntoView({ behavior: 'smooth', block: 'end' });
                  return;
                }
                // Fallback: manipulate scrollable container
                const container = document.getElementById(`scrollableDiv-${thread.id}`);
                if (!container) return;
                // Inverse + column-reverse: bottom corresponds to scrollTop ~ 0
                container.scrollTop = 0;
              }}
              className="absolute bottom-4 right-3 rounded-full bg-primary text-primary-foreground shadow-md px-3 py-2 text-xs font-semibold hover:brightness-110 transition"
              aria-label={`Jump to latest. ${unreadCount} unread`}
            >
              {unreadCount} new
            </button>
          )}
        </div>
      </div>
      <div className="px-3 py-2">
        <MessageActionPanel threadId={thread.id} />
        <ChatInput 
          ref={chatInputRef} 
          onSendMessage={handleSendMessage} 
          chatId={String(thread.id)}
          chatType={thread.type === 'one-on-one' ? 'one_to_one' : 'group'}
          threadId={thread.id}
        />
      </div>
    </div>
  );
};

export default ChatView;
