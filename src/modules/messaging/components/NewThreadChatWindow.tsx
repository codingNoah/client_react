import React, { useState } from 'react';
import PropertyDetails from '@/modules/messaging/components/NewThreadPropertyDetails';
import UserSearchBar from '@/modules/messaging/components/NewThreadUserSearchBar';
import SelectedUsersChips from '@/modules/messaging/components/NewThreadSelectedUsersChips';
import SuggestedUsersList from '@/modules/messaging/components/NewThreadSuggestedUsersList';
import ChatInput from '@/modules/messaging/components/ChatInput';
import { useAppDispatch, useAppSelector } from '@/redux/hook';
import Dismiss from '@/assets/images/dismiss.svg'
import { createThread } from '@/redux/api/messaging/messagingSlice';
import clsx from 'clsx';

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
  threadType: 'property' | 'general' | 'direct';
  index: number;
}

const windowWidth = 400; // px, adjust if needed
const spacing = 16; // px, adjust if needed

const NewThreadChatWindow: React.FC<NewThreadChatWindowProps> = ({ onClose, threadType, index }) => {
  const [search, setSearch] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<any[]>([]);
  const dispatch = useAppDispatch();
  const minimized = useAppSelector(state => state.messaging.newThreadWindowMinimized);

  const rightPosition = 20 + (index * (windowWidth + spacing)); // Start 20px from right edge

  if (minimized) return null;

  const isDirect = threadType === 'direct';

  // Filter users based on search and not already selected
  const filteredUsers = sampleUsers.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) &&
      !selectedUsers.some((sel) => sel.id === u.id)
  );

  // Modified handleUserSelect for direct message
  const handleUserSelect = (user: any) => {
    if (isDirect) {
      setSelectedUsers([user]);
    } else {
      setSelectedUsers((prev) => [...prev, user]);
    }
    setSearch('');
  };

  const handleUserRemove = (userId: string) => {
    setSelectedUsers((prev) => prev.filter((u) => u.id !== userId));
  };

  const handleSendFirstMessage = (message: string) => {
    dispatch(createThread({
      type: threadType,
      users: selectedUsers,
      property: threadType === 'property' ? sampleProperty : undefined,
      firstMessage: message,
    }));
    // No need to call onClose, handled by Redux
  };

  // UI logic
  const showSuggestedList = search.length > 0 || selectedUsers.length === 0;
  const showSingleUserPreview = search.length === 0 && selectedUsers.length === 1;
  const showGroupPreview = !isDirect && search.length === 0 && selectedUsers.length > 1;
  const showChatInput =
    search.length === 0 &&
    (
      (isDirect && selectedUsers.length === 1) ||
      (!isDirect && selectedUsers.length > 0)
    );

  return (
    <div
      className="bg-white shadow-lg flex flex-col overflow-hidden z-50
        md:fixed md:bottom-4 md:w-[21.875rem] md:h-[30.25rem] md:rounded-tl-[1rem] md:rounded-tr-[1rem] md:right-[var(--right-position,0px)]
        sm:w-full sm:h-full sm:bottom-0 sm:right-0 sm:rounded-none"
      style={{ ...(window.innerWidth >= 768 ? { right: rightPosition, bottom: -2 } : {height: "100%"}) }}
      tabIndex={0}
    >
      {/* Header with minimize and close */}
      <div className="flex items-center justify-between px-4 py-3 bg-white">
        <span className="font-semibold text-[0.875rem]">{isDirect ? "Direct Message" : "New Thread"}</span>
        <div className="flex items-center gap-2">
          {/* <button
            className="text-gray-400 hover:text-gray-700 text-xl"
            onClick={e => { e.stopPropagation(); dispatch(minimizeNewThreadWindow()); }}
            aria-label="Minimize new thread window"
          >
            &minus;
          </button> */}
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

      {/* Selected Users Chips (not for direct) */}
      {!isDirect && <SelectedUsersChips users={selectedUsers} onRemove={handleUserRemove} />}

      {/* User Search Bar */}
      <UserSearchBar value={search} onChange={setSearch} isDirect={isDirect}/>
      
      {/* Suggested Users List */}
      {showSuggestedList && (
        <SuggestedUsersList users={filteredUsers} onSelect={handleUserSelect} />
      )}
      {/* Single User Preview */}
      {showSingleUserPreview && (
        <div className="flex flex-col items-center py-8">
          <img src={selectedUsers[0].avatar} alt={selectedUsers[0].name} className="w-16 h-16 rounded-full mb-2" />
          <div className="font-semibold text-lg">{selectedUsers[0].name}</div>
        </div>
      )}
      {/* Group Preview (not for direct) */}
      {showGroupPreview && (
        <div className="flex flex-col items-center py-8">
          <div className="flex -space-x-2 mb-2">
            {selectedUsers.slice(0, 3).map((u: any) => (
              <img key={u.id} src={u.avatar} alt={u.name} className="w-10 h-10 rounded-full border-2 border-white" />
            ))}
            {selectedUsers.length > 3 && (
              <span className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-sm font-semibold border-2 border-white">+{selectedUsers.length - 3}</span>
            )}
          </div>
          <div className="font-semibold text-base mb-1">{selectedUsers.map((u: any) => u.name).join(', ')}</div>
          <div className="text-xs text-gray-500 mb-2">You created this group</div>
          <div className="flex gap-4">
            <button className="flex flex-col items-center text-gray-500 hover:text-gray-700">
              <span className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center mb-1">🔗</span>
              <span className="text-xs">Add</span>
            </button>
            <button className="flex flex-col items-center text-gray-500 hover:text-gray-700">
              <span className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center mb-1">✏️</span>
              <span className="text-xs">Name</span>
            </button>
          </div>
        </div>
      )}
      {/* Chat input for first message */}
      {showChatInput && (
        <div className="p-2 mt-auto">
          <ChatInput
            disabled={selectedUsers.length === 0}
            onSendMessage={handleSendFirstMessage}
          />
        </div>
      )}
    </div>
  );
};

export default NewThreadChatWindow; 