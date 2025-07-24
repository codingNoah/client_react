import React, { useState } from 'react';
import PropertyDetails from '@/modules/messaging/components/NewThreadPropertyDetails';
import UserSearchBar from '@/modules/messaging/components/NewThreadUserSearchBar';
import SelectedUsersChips from '@/modules/messaging/components/NewThreadSelectedUsersChips';
import SuggestedUsersList from '@/modules/messaging/components/NewThreadSuggestedUsersList';
import ChatInput from '@/modules/messaging/components/ChatInput';
import { useAppDispatch, useAppSelector } from '@/redux/hook';
import Dismiss from '@/assets/images/dismiss.svg'
import { createThread } from '@/redux/api/messaging/messagingSlice';
import GroupPreview from './GroupPreview';
import SingleUserPreview from './SingleUserPreview';
import { useIsMobile } from '@/hooks/use-mobile';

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

const windowWidth = 400; // px, adjust if needed
const spacing = 16; // px, adjust if needed

const NewThreadChatWindow: React.FC<NewThreadChatWindowProps> = ({ onClose, threadType, index }) => {
  const [search, setSearch] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<any[]>([]);
  const dispatch = useAppDispatch();
  const minimized = useAppSelector(state => state.messaging.newThreadWindowMinimized);
  const isMobile = useIsMobile();

  const rightPosition = 20 + (index * (windowWidth + spacing)); // Start 20px from right edge

  if (minimized) return null;

  // Filter users based on search and not already selected
  const filteredUsers = sampleUsers.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) &&
      !selectedUsers.some((sel) => sel.id === u.id)
  );

  // handleUserSelect for group (no direct logic)
  const handleUserSelect = (user: any) => {
    setSelectedUsers((prev) => [...prev, user]);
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
      isMobile,
    }));
    // No need to call onClose, handled by Redux
  };

  // UI logic
  const showSuggestedList = search.length > 0 || selectedUsers.length === 0;
  const showSingleUserPreview = search.length === 0 && selectedUsers.length === 1;
  const showGroupPreview = search.length === 0 && selectedUsers.length > 1;
  const showChatInput = search.length === 0 && selectedUsers.length > 0;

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
      
      {/* Suggested Users List */}
      {showSuggestedList && (
        <SuggestedUsersList users={filteredUsers} onSelect={handleUserSelect} />
      )}
      {/* Single User Preview */}
      {showSingleUserPreview && (
        <SingleUserPreview user={selectedUsers[0]} />
      )}
      {/* Group Preview */}
      {showGroupPreview && (
        <GroupPreview selectedUsers={selectedUsers} />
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