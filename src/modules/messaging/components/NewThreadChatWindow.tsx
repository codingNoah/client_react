import React, { useState } from 'react';
import PropertyDetails from '@/modules/messaging/components/NewThreadPropertyDetails';
import UserSearchBar from '@/modules/messaging/components/NewThreadUserSearchBar';
import SelectedUsersChips from '@/modules/messaging/components/NewThreadSelectedUsersChips';
import SuggestedUsersList from '@/modules/messaging/components/NewThreadSuggestedUsersList';
import ChatInput from '@/modules/messaging/components/ChatInput';
import { useAppDispatch, useAppSelector } from '@/redux/hook';
import { minimizeNewThreadWindow, focusWindow } from '@/redux/api/messaging/messagingSlice';
import { createThread } from '@/redux/api/messaging/messagingSlice';

// Sample data for users
const sampleUsers = [
  {
    id: '1',
    name: 'Jeremy Smith',
    avatar: 'https://randomuser.me/api/portraits/men/1.jpg',
    location: 'New York, NY',
    role: 'N/A',
    badge: '',
  },
  {
    id: '2',
    name: 'Gordon Sran',
    avatar: 'https://randomuser.me/api/portraits/men/2.jpg',
    location: 'Scottsdale, AZ',
    role: 'Acquisitions',
    badge: 'Acquisitions',
  },
  {
    id: '3',
    name: 'Hamza Javed',
    avatar: 'https://randomuser.me/api/portraits/men/3.jpg',
    location: 'New York, NY',
    role: 'N/A',
    badge: '',
  },
  {
    id: '4',
    name: 'Simon Williams',
    avatar: 'https://randomuser.me/api/portraits/men/4.jpg',
    location: 'Wasco, CA',
    role: 'Buyer',
    badge: 'Buyer',
  },
  {
    id: '5',
    name: 'Abdulmejid Kelil Shifa',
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

  // Filter users based on search and not already selected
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
    dispatch(createThread({
      type: threadType,
      users: selectedUsers,
      property: threadType === 'property' ? sampleProperty : undefined,
      firstMessage: message,
    }));
    // No need to call onClose, handled by Redux
  };

  return (
    <div
      className="fixed bottom-4 bg-white rounded-lg shadow-lg flex flex-col max-h-[80vh] overflow-hidden z-50 md:w-[400px] sm:w-full sm:bottom-0 sm:right-0 sm:rounded-none"
      style={{ right: rightPosition, width: windowWidth }}
      onClick={() => dispatch(focusWindow({ type: 'new-thread' }))}
      tabIndex={0}
    >
      {/* Header with minimize and close */}
      <div className="flex items-center justify-between px-4 py-2 border-b bg-white">
        <span className="font-semibold text-base">New Thread</span>
        <div className="flex items-center gap-2">
          <button
            className="text-gray-400 hover:text-gray-700 text-xl"
            onClick={e => { e.stopPropagation(); dispatch(minimizeNewThreadWindow()); }}
            aria-label="Minimize new thread window"
          >
            &minus;
          </button>
          <button
            className="text-gray-400 hover:text-gray-700 text-xl"
            onClick={e => { e.stopPropagation(); onClose(); }}
            aria-label="Close new thread window"
          >
            ×
          </button>
        </div>
      </div>
      {/* Property Details (only for property thread) */}
      {threadType === 'property' && <PropertyDetails property={sampleProperty} />}
      {/* User Search Bar */}
      <UserSearchBar value={search} onChange={setSearch} />
      {/* Selected Users Chips */}
      <SelectedUsersChips users={selectedUsers} onRemove={handleUserRemove} />
      {/* Suggested Users List */}
      <SuggestedUsersList users={filteredUsers} onSelect={handleUserSelect} />
      {/* Chat input for first message */}
      <div className="p-4 border-t mt-auto">
        <ChatInput
          placeholder={selectedUsers.length === 0 ? 'Select users to start a conversation' : 'Type to start a conversation'}
          disabled={selectedUsers.length === 0}
          onSendMessage={handleSendFirstMessage}
        />
      </div>
    </div>
  );
};

export default NewThreadChatWindow; 