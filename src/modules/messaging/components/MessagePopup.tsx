import { useIsMobile } from '@/hooks/use-mobile';
import { useState } from 'react';
import MessageTabs from './MessageTabs';
import MessageList from './MessageList';
import ArrowExpand from '@/assets/images/arrow-expand.svg';
import TriangleIndictor from '@/assets/images/triangle_indicator.svg';
import MessageStart from '@/assets/images/edit.svg'
import ReiIcon from '@/assets/images/homedipo_icon.svg'
import SearchIcon from "@/assets/images/search_icon.svg"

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
      badgeIcon: <span className="ml-1"><img src="/src/assets/images/home_despo.svg" alt="badge" className="w-[1rem] h-[1rem] inline" /></span>,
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
      badgeIcon: <span className="ml-1"><svg className="w-[1rem] h-[1rem] text-green-600 inline" fill="currentColor" viewBox="0 0 20 20"><circle cx="10" cy="10" r="10" /></svg></span>,
      lastMessage: 'I want to buy this property...',
      lastMessageStatus: 'unread' as const,
      time: 'Today, 9.52pm',
      unreadCount: 1,
    },
    // ... more example threads ...
  ];

  return (
    <div
      className={`fixed z-50 bg-card text-popover-foreground border border-border shadow-lg transition-all duration-200 font-sans ${
        isMobile
          ? 'inset-0 rounded-none w-full h-full' // Fullscreen on mobile
          : 'top-[5rem] right-[7rem] w-[25rem] h-[53.3125rem] rounded-lg' // Floating panel on desktop
      }`}
      style={{
        maxWidth: isMobile ? '100vw' : '25rem',
        maxHeight: isMobile ? '100vh' : '53.3125rem'
      }}
    >
      {/* Triangle Indicator */}
      <div className="flex justify-center relative -top-[1rem] z-10">
        <img src={TriangleIndictor} alt="Triangle Indicator" className="h-[1.5rem] w-[2rem]" />
      </div>
      {/* Tabs and Actions Row */}
      <div className="bg-muted px-[1rem] pt-[0.5rem] pb-[0.75rem]">
        <div className="rounded-lg w-[25rem] h-[3.875rem] mx-auto flex items-center bg-[#F5F6FA]">
          <div className="flex-1">
            <MessageTabs
              activeTab={activeTab}
              onTabChange={setActiveTab}
              generalCount={generalCount}
              propertyCount={propertyCount}
            />
          </div>
          <div className="flex items-center gap-[0.5rem] ml-[1rem]">
            {/* Message Starter icon (always shown, right of tabs) */}
            <button
              className="p-[0.5rem] rounded hover:bg-accent transition-colors"
              aria-label="Start new message"
            >
              <img src={MessageStart} alt="Start new message" className="h-[1.25rem] w-[1.25rem]" />
            </button>
            {/* Expand or Dismiss icon (rightmost) */}
            <button
              className="p-[0.5rem] rounded hover:bg-accent transition-colors"
              aria-label={isMobile ? 'Close' : 'Expand'}
              onClick={onClose}
            >
              {isMobile ? (
                <svg width="1.375rem" height="1.375rem" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                <img src={ArrowExpand} alt="Expand" className="h-[1.25rem] w-[1.25rem]" />
              )}
            </button>
          </div>
        </div>
      </div>
      {/* Search Bar */}
      <div className="px-[1rem] pt-[0.5rem]">
        <div className="flex items-center bg-input rounded-lg px-[0.75rem] py-[0.5rem] border border-border font-sans">
          <span className="mr-[0.5rem]">
            <img src={ReiIcon} alt="Home" className="w-[1.25rem] h-[1.25rem]" />
          </span>
          <input
            type="text"
            placeholder="Search Messages..."
            className="flex-1 bg-transparent outline-none border-0 text-sm placeholder:text-muted-foreground font-sans"
          />
          <img src={SearchIcon} alt="Search" className="w-[1.25rem] h-[1.25rem] text-muted-foreground ml-[0.5rem]" />

        </div>
      </div>
      {/* Content */}
      <div className="overflow-y-auto" style={{ height: 'calc(100% - 10rem)' }}>
        <MessageList threads={threads} />
      </div>
    </div>
  );
};

export default MessagePopup; 