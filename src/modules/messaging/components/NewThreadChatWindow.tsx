import React, { useState, useEffect } from 'react';
import PropertyDetails from '@/modules/messaging/components/NewThreadPropertyDetails';
import UserSearchBar from '@/modules/messaging/components/NewThreadUserSearchBar';
import SelectedUsersChips from '@/modules/messaging/components/NewThreadSelectedUsersChips';
import SuggestedUsersList from '@/modules/messaging/components/NewThreadSuggestedUsersList';
import ChatInput from '@/modules/messaging/components/ChatInput';
import { useAppDispatch, useAppSelector } from '@/redux/hook';
import Dismiss from '@/assets/images/dismiss.svg'
import { createThread, openChat, openMobileChat, closeNewThreadWindow } from '@/redux/api/messaging/messagingSlice';
import GroupPreview from './GroupPreview';
import SingleUserPreview from './SingleUserPreview';
import { useIsMobile } from '@/hooks/use-mobile';
import { useLazyGetOneToOneChatsQuery } from '@/redux/api/messaging/messagingApi';
import ChatMessageList from './ChatMessageList'; // <-- Import ChatMessageList
import type { Thread } from '@/modules/messaging/types/thread';
import type { ChatMessage } from '@/modules/messaging/types/chatMessage';
import { transformMessageToChatMessage } from '@/lib/messageTransformer';

// Sample data for users
const sampleUsers = [
  {
    id: '1',
    name: 'Alex Johnson',
    avatar: 'https://randomuser.me/api/portraits/men/1.jpg',
    location: 'New York, NY',
    role: 'N/A',
    badge: '',
  },
  {
    id: '2',
    name: 'Taylor Lee',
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

  // --- State for Dynamic View ---
  const [historyMessages, setHistoryMessages] = useState<ChatMessage[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [triggerGetHistory] = useLazyGetOneToOneChatsQuery();
  
  // This is the thread object we'll use if we need to open the full chat
  const [currentThread, setCurrentThread] = useState<Thread | null>(null);

  useEffect(() => {
    // --- New Feature: If user starts searching again, hide the history ---
    if (search.length > 0) {
      setHistoryMessages([]);
      setCurrentThread(null);
    }
    
    const checkForHistory = async () => {
      // Only run this check if the search is empty and we have one user
      if (search.length > 0 || selectedUsers.length !== 1) {
        setHistoryMessages([]);
        setCurrentThread(null);
        return;
      }
      
      setIsLoadingHistory(true);
      const user = selectedUsers[0];
      try {
        const response = await triggerGetHistory({ 
            senderId: "178ecd29-7c94-4ec8-bc57-202fb8059cdf", // Replace with dynamic ID
            recipientId: user.id, 
            limit: 20 // Fetch a page of messages
        }).unwrap();

        if (response.messages.length > 0) {
          // History exists, transform it and set it for display
          const transformed = response.messages.map(transformMessageToChatMessage);
          setHistoryMessages(transformed);
          // Also, store the thread info in case the user sends a message
          setCurrentThread({
            id: user.id, names: user.name, avatars: [user.avatar], type: 'one-on-one',
            lastMessage: transformed[0]?.message || '', timestamp: Date.now(), messages: []
          });
        } else {
          setHistoryMessages([]);
          setCurrentThread(null);
        }
      } catch (error) {
        console.log("No existing chat history found.");
        setHistoryMessages([]);
        setCurrentThread(null);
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

  const handleSendFirstMessage = (message: string) => {
    // If we were showing history, sending a message opens that full chat view
    if (currentThread) {
      dispatch(closeNewThreadWindow());
      if (isMobile) {
        dispatch(openMobileChat(currentThread));
      } else {
        dispatch(openChat({ thread: currentThread }));
      }
      return;
    }
    
    // Otherwise, create a new thread
    dispatch(createThread({ type: threadType, users: selectedUsers, firstMessage: message, isMobile }));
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
        isLoadingHistory ? (
          <div className="text-center p-8">Loading history...</div>
        ) : historyMessages.length > 0 ? (
          // --- New Feature: Show ChatMessageList directly ---
          <div className="flex-1 min-h-0">
            <ChatMessageList
              chatMessages={historyMessages}
              isChatWindow={!isMobile}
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