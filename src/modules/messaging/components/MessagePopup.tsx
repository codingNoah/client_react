import { useIsMobile } from '@/hooks/use-mobile';
import { useState } from 'react';
import MessageTabs from './MessageTabs';
import MessageList from './MessageList';
import ArrowExpand from '@/assets/images/arrow-expand.svg';
import TriangleIndictor from '@/assets/images/triangle_indicator.svg';
import MessageStart from '@/assets/images/edit.svg'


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
      className={`fixed z-50 bg-popover text-popover-foreground border border-border shadow-lg transition-all duration-200 font-sans ${
        isMobile
          ? 'inset-0 rounded-none w-full h-full' // Fullscreen on mobile
          : 'top-20 right-28 w-[400px] h-[600px] rounded-lg' // Floating panel on desktop
      }`}
      style={{ maxWidth: isMobile ? '100vw' : 400, maxHeight: isMobile ? '100vh' : 600 }}
    >
      {/* Triangle Indicator */}
      <div className="flex justify-center relative -top-4 z-10">
        <img src={TriangleIndictor} alt="Triangle Indicator" className="h-6 w-8" />
      </div>
      {/* Tabs and Actions Row */}
      <div className="flex items-center justify-between px-4 pt-2 pb-3">
        <div className="flex-1">
          <MessageTabs
            activeTab={activeTab}
            onTabChange={setActiveTab}
            generalCount={generalCount}
            propertyCount={propertyCount}
          />
        </div>
        <div className="flex items-center gap-2 ml-4">
          {/* Message Starter icon (always shown, right of tabs) */}
          <button
            className="p-2 rounded hover:bg-accent transition-colors"
            aria-label="Start new message"
          >
            <img src={MessageStart} alt="Start new message" className="h-5 w-5" />
          </button>
          {/* Expand or Dismiss icon (rightmost) */}
          <button
            className="p-2 rounded hover:bg-accent transition-colors"
            aria-label={isMobile ? 'Close' : 'Expand'}
            onClick={onClose}
          >
            {isMobile ? (
              <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <img src={ArrowExpand} alt="Expand" className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>
      {/* Search Bar */}
      <div className="px-4 pb-2">
        <div className="flex items-center bg-muted rounded-lg px-3 py-2 border border-border font-sans">
          <span className="mr-2">
            <img src="/src/assets/images/home_despo.svg" alt="Home" className="w-5 h-5" />
          </span>
          <input
            type="text"
            placeholder="Search Messages..."
            className="flex-1 bg-transparent outline-none border-0 text-sm placeholder:text-muted-foreground font-sans"
          />
          <svg className="w-5 h-5 text-muted-foreground ml-2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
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