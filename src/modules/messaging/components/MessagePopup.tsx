import { useIsMobile } from '@/hooks/use-mobile';
import { useState } from 'react';
import MessageTabs from './MessageTabs';
import MessageList from './MessageList';

interface MessagePopupProps {
  onClose: () => void;
}

export const MessagePopup: React.FC<MessagePopupProps> = ({ onClose }) => {
  const isMobile = useIsMobile();
  const [activeTab, setActiveTab] = useState<'general' | 'property'>('general');

  // Example counts, replace with real data as needed
  const generalCount = 3;
  const propertyCount = 2;

  // Example threads data (replace with real data)
  const threads = [
    {
      id: 1,
      avatars: [
        'https://randomuser.me/api/portraits/men/32.jpg',
      ],
      names: 'Bob Simons',
      badgeIcon: <span className="ml-1"><img src="/src/assets/images/home_despo.svg" alt="badge" className="w-4 h-4 inline" /></span>,
      lastMessage: 'Hahahahah!',
      lastMessageStatus: 'unread' as const,
      time: 'Today, 9.52pm',
      unreadCount: 1,
    },
    {
      id: 2,
      avatars: [
        'https://randomuser.me/api/portraits/men/33.jpg',
      ],
      names: 'David Kemp',
      badgeIcon: <span className="ml-1"><svg className="w-4 h-4 text-green-600 inline" fill="currentColor" viewBox="0 0 20 20"><circle cx="10" cy="10" r="10" /></svg></span>,
      lastMessage: 'I want to buy this property...',
      lastMessageStatus: 'unread' as const,
      time: 'Today, 9.52pm',
      unreadCount: 1,
    },
    // ... more example threads ...
  ];

  return (
    <div
      className={`fixed z-50 bg-white border shadow-lg transition-all duration-200 ${
        isMobile
          ? 'inset-0 rounded-none w-full h-full' // Fullscreen on mobile
          : 'top-16 right-4 w-[400px] h-[600px] rounded-lg' // Floating panel on desktop
      }`}
      style={{ maxWidth: isMobile ? '100vw' : 400, maxHeight: isMobile ? '100vh' : 600 }}
    >
      {/* Header */}
      <div className="flex justify-between items-center p-4 border-b bg-gray-50">
        <span className="font-semibold">Messages</span>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 p-1 rounded transition-colors"
          aria-label="Close messages"
        >
          &times;
        </button>
      </div>
      {/* Tabs */}
      <div className="w-full">
        <MessageTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
          generalCount={generalCount}
          propertyCount={propertyCount}
        />
      </div>
      {/* Search Bar */}
      <div className="px-4 pb-2">
        <div className="flex items-center bg-[#F5F6FA] rounded-lg px-3 py-2 border border-gray-200">
          <span className="mr-2">
            {/* Example home icon, replace with your own if needed */}
            <img src="/src/assets/images/home_despo.svg" alt="Home" className="w-5 h-5" />
          </span>
          <input
            type="text"
            placeholder="Search Messages..."
            className="flex-1 bg-transparent outline-none border-0 text-sm placeholder-gray-400"
          />
          <svg className="w-5 h-5 text-gray-400 ml-2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </div>
      </div>
      {/* Content */}
      <div className="p-4 overflow-y-auto h-[calc(100%-160px)]">
        <MessageList threads={threads} />
      </div>
    </div>
  );
};

export default MessagePopup; 