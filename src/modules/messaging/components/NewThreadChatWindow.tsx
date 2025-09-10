import React, { useState, useEffect, useCallback } from 'react';
import PropertyDetails from '@/modules/messaging/components/NewThreadPropertyDetails';
import UserSearchBar from '@/modules/messaging/components/NewThreadUserSearchBar';
import SelectedUsersChips from '@/modules/messaging/components/NewThreadSelectedUsersChips';
import SuggestedUsersList from '@/modules/messaging/components/NewThreadSuggestedUsersList';
import ChatInput from '@/modules/messaging/components/ChatInput';
import { useAppDispatch, useAppSelector } from '@/redux/hook';
import { selectCurrentUser } from '@/redux/api/auth/userSlice';
import Dismiss from '@/assets/images/dismiss.svg'
import { createThread, openChat, openMobileChat, closeNewThreadWindow, clearActiveMobileNewThreadType } from '@/redux/api/messaging/messagingSlice';
import GroupPreview from './GroupPreview';
import SingleUserPreview from './SingleUserPreview';
import { useIsMobile } from '@/hooks/use-mobile';
import { useLazyGetOneToOneChatsQuery, useSendOneToOneMessageMutation } from '@/redux/api/messaging/messagingApi';
import ChatMessageList from './ChatMessageList'; 
import type { Thread } from '@/modules/messaging/types/thread';
import type { ChatMessage } from '@/modules/messaging/types/chatMessage';
import { transformMessageToChatMessage } from '@/lib/messageTransformer';
import type { CursorPaginatedMessages } from '@/redux/api/messaging/messagingApi';
import { sortMessagesChronologically } from '@/lib/utils';

// Sample data for users
const sampleUsers = [
  {
    id: '411bc5a0-6051-708e-7a77-8fd9e78ab3f9',
    name: 'Brandon Callway',
    avatar: 'https://randomuser.me/api/portraits/men/0.jpg',
    location: 'New York, NY',
    role: 'N/A',
    badge: '',
  },
  {
    id: '41bb45c0-1001-704d-4824-0b3f226970a4',
    name: 'Yenoh Smith',
    avatar: 'https://randomuser.me/api/portraits/men/1.jpg',
    location: 'New York, NY',
    role: 'N/A',
    badge: '',
  },
  {
    id: '91db6560-0081-706a-ebf0-1c448819ed59',
    name: 'Abzeko Parker',
    avatar: 'https://randomuser.me/api/portraits/men/2.jpg',
    location: 'Scottsdale, AZ',
    role: 'Acquisitions',
    badge: 'Acquisitions',
  },
  {
    id: '3',
    name: 'Morgan Patel',
    avatar: 'https://randomuser.me/api/portraits/men/3.jpg',
    location: 'New York, NY',
    role: 'N/A',
    badge: '',
  },
  {
    id: '4',
    name: 'Jordan Kim',
    avatar: 'https://randomuser.me/api/portraits/men/4.jpg',
    location: 'Wasco, CA',
    role: 'Buyer',
    badge: 'Buyer',
  },
  {
    id: '5',
    name: 'Casey Nguyen',
    avatar: 'https://randomuser.me/api/portraits/men/5.jpg',
    location: 'New York, NY',
    role: 'N/A',
    badge: '',
  },
];

// Sample property data
const sampleProperty = {
  id: 'p1',
  address: '123 Peachtree Street NE, Atlanta, GA',
  image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb',
  beds: 3,
  baths: 2,
  sqft: 1560,
};

interface NewThreadChatWindowProps {
  onClose: () => void;
  threadType: 'property' | 'general';
  index: number;
}

const windowWidth = 400; 
const spacing = 16; 

const NewThreadChatWindow: React.FC<NewThreadChatWindowProps> = ({ onClose, threadType, index }) => {
  const [search, setSearch] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<any[]>([]);
  const dispatch = useAppDispatch();
  const minimized = useAppSelector(state => state.messaging.newThreadWindowMinimized);
  const isMobile = useIsMobile();
  const currentUser = useAppSelector(selectCurrentUser);
  console.log(currentUser);

  const [historyMessages, setHistoryMessages] = useState<ChatMessage[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [historyCursor, setHistoryCursor] = useState<any>(null);
  const [hasMoreHistory, setHasMoreHistory] = useState(true);
  const [currentThread, setCurrentThread] = useState<Thread | null>(null);
  
  const [triggerGetHistory, { isFetching: isFetchingHistory }] = useLazyGetOneToOneChatsQuery();
  const [sendOneToOneMessage] = useSendOneToOneMessageMutation();

  
  const loadMoreHistory = useCallback(async () => {
    if (isFetchingHistory || !hasMoreHistory || !historyCursor) return;

    const user = selectedUsers[0];
    if (!user) return;
    
    try {
      const response = await triggerGetHistory({
        senderId: currentUser?.id || '',
        recipientId: user.id,
        limit: 20,
        direction: 'before',
        cursorMessageId: historyCursor || undefined,
      }).unwrap() as CursorPaginatedMessages;

      const transformed = (response.messages || []).map(transformMessageToChatMessage);
      // Prepend older messages to the list
      setHistoryMessages(prev => [...transformed, ...prev]); 
      
      const nextCursor = response.pagination?.olderMessagesCursor || null;
      setHistoryCursor(nextCursor);
      setHasMoreHistory(!!response.pagination?.hasMoreOlder);
    } catch (error) {
      console.error("Failed to load more history:", error);
      setHasMoreHistory(false);
    }
  }, [isFetchingHistory, hasMoreHistory, historyCursor, selectedUsers, triggerGetHistory, currentUser?.id]);


  useEffect(() => {
    const checkForHistory = async () => {
      // Reset state if selection changes
      setHistoryMessages([]);
      setCurrentThread(null);
      setHasMoreHistory(true);
      setHistoryCursor(null);

      if (search.length > 0 || selectedUsers.length !== 1) {
        return;
      }
      
      setIsLoadingHistory(true);
      const user = selectedUsers[0];
      try {
        const response = await triggerGetHistory({ 
            senderId: currentUser?.id || '',
            recipientId: user.id, 
            limit: 20 
        }).unwrap() as CursorPaginatedMessages;

        if ((response.messages || []).length > 0) {
          const transformed = (response.messages || []).map(transformMessageToChatMessage);
          setHistoryMessages(transformed);
          const nextCursor = response.pagination?.olderMessagesCursor || null;
          setHistoryCursor(nextCursor);
          setHasMoreHistory(!!response.pagination?.hasMoreOlder);
          setCurrentThread({
            id: user.id, names: user.name, avatars: [user.avatar], type: 'one-on-one',
            lastMessage: transformed[0]?.message || '', timestamp: Date.now(), messages: []
          });
        }
      } catch (error) {
        console.log("No existing chat history found.");
      } finally {
        setIsLoadingHistory(false);
      }
    };

    checkForHistory();
  }, [selectedUsers, search, triggerGetHistory]);

  const rightPosition = 20 + (index * (windowWidth + spacing)); 

  if (minimized) return null;

  const filteredUsers = sampleUsers.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) &&
      !selectedUsers.some((sel) => sel.id === u.id)
  );

  const handleUserSelect = (user: any) => {
    setSelectedUsers((prev) => [...prev, user]);
    setSearch('');
  };

  const handleUserRemove = (userId: string) => {
    setSelectedUsers((prev) => prev.filter((u) => u.id !== userId));
  };

  const handleSendFirstMessage = async (message: string) => {
    if (currentThread) {
      try {
        await sendOneToOneMessage({
          sender: currentUser?.id || '',
          recipient: currentThread.id,
          message: message,
        }).unwrap();

        
        dispatch(closeNewThreadWindow());
        if (isMobile) {
          dispatch(openMobileChat(currentThread));
          dispatch(clearActiveMobileNewThreadType());
        } else {
          dispatch(openChat({ thread: currentThread }));
        }
      } catch (error) {
        console.error("Failed to send message to existing thread:", error);
      }
      return; 
    }
    
    dispatch(createThread({ 
      type: threadType, 
      users: selectedUsers, 
      firstMessage: message, 
      isMobile,
      currentUserId: currentUser?.id || ''
    }));
  };

  // --- UI Logic ---
  const showSuggestedList = search.length > 0 || selectedUsers.length === 0;
  const showSingleUserContent = selectedUsers.length === 1 && search.length === 0;
  const showGroupPreview = selectedUsers.length > 1 && search.length === 0;
  const showChatInput = selectedUsers.length > 0;

  return (
    <div
      className="bg-card shadow-lg flex flex-col overflow-hidden z-50 border-border border-1
        md:fixed md:bottom-4 md:w-[21.875rem] md:h-[30.25rem] md:rounded-tl-[1rem] md:rounded-tr-[1rem] md:right-[var(--right-position,0px)]
        sm:w-full sm:h-full sm:bottom-0 sm:right-0 sm:rounded-none"
      style={{ ...(window.innerWidth >= 768 ? { right: rightPosition, bottom: -2 } : {height: "100%"}) }}
      tabIndex={0}
    >
      {/* Header with minimize and close */}
      <div className="flex items-center justify-between px-4 py-3 bg-card">
        <span className="font-semibold text-[0.875rem]">New Thread</span>
        <div className="flex items-center gap-2">
          <button
            className="text-gray-400 hover:text-gray-700 text-xl"
            onClick={e => { e.stopPropagation(); onClose(); }}
            aria-label="Close new thread window"
          >
            <img src={Dismiss} alt="chat window dismissing icon." />
          </button>
        </div>
      </div>
      {/* Property Details (only for property thread) */}
      {threadType === 'property' && <PropertyDetails property={sampleProperty} />}

      <div className="gap-2 border-b px-4">
        <SelectedUsersChips users={selectedUsers} onRemove={handleUserRemove} />
        <UserSearchBar value={search} onChange={setSearch} />
      </div>
      
      {showSuggestedList && <SuggestedUsersList users={filteredUsers} onSelect={handleUserSelect} />}
      
      {showGroupPreview && <GroupPreview selectedUsers={selectedUsers} />}

      {showSingleUserContent && (
        isLoadingHistory && historyMessages.length === 0 ? (
          <div className="text-center p-8">Loading history...</div>
        ) : historyMessages.length > 0 ? (
          
          <div className="flex-1 min-h-0">
            <ChatMessageList
              chatMessages={sortMessagesChronologically(historyMessages)}
              isChatWindow={!isMobile}
              hasMoreOlder={hasMoreHistory}
              onLoadOlder={loadMoreHistory}
              isLoadingOlder={isFetchingHistory}
              threadId={currentThread?.id || ''}
            />
          </div>
        ) : (
          <SingleUserPreview user={selectedUsers[0]} />
        )
      )}
      
      {showChatInput && (
        <div className="p-2 mt-auto">
          <ChatInput onSendMessage={handleSendFirstMessage} />
        </div>
      )}
    </div>
  );
};

export default NewThreadChatWindow;