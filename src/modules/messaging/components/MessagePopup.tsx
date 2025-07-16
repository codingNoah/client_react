import { useIsMobile } from '@/hooks/use-mobile';
import { useState } from 'react';
import TabNavigation from '@/components/shared/TabNavigation';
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
      badgeIcon: <span className="ml-1"><img src="/src/assets/images/home_despo.svg" alt="badge" className="w-[1rem] h-[1rem] inline" /></span>,
      lastMessage: 'I want to buy this property...',
      lastMessageStatus: 'unread' as const,
      time: 'Today, 9.52pm',
      unreadCount: 1,
    },
    // Sample group thread with multiple avatars
    {
      id: 3,
      avatars: [
        'https://randomuser.me/api/portraits/men/34.jpg',
        'https://randomuser.me/api/portraits/women/44.jpg',
        'https://randomuser.me/api/portraits/men/35.jpg',
        'https://randomuser.me/api/portraits/women/45.jpg',
      ],
      names: 'Bob, Samantha, Maria and 2 others',
      badgeIcon: <span className="ml-1"><img src="/src/assets/images/home_despo.svg" alt="badge" className="w-[1rem] h-[1rem] inline" /></span>,
      lastMessage: 'I want to buy..',
      lastMessageStatus: 'read' as const,
      time: 'Today, 9.52pm',
      unreadCount: 2,
    },
    {
      id: 4,
      avatars: [
        'https://randomuser.me/api/portraits/men/34.jpg',
        'https://randomuser.me/api/portraits/women/44.jpg',
        'https://randomuser.me/api/portraits/men/35.jpg',
      ],
      names: 'Bob, Samantha, Maria and 2 others',
      badgeIcon: <span className="ml-1"><img src="/src/assets/images/home_despo.svg" alt="badge" className="w-[1rem] h-[1rem] inline" /></span>,
      lastMessage: 'I want to buy..',
      lastMessageStatus: 'read' as const,
      time: 'Today, 9.52pm',
      unreadCount: 2,
    },
    // ... more example threads ...
  ];

  const tabs = [
    {
      label: "General Messages",
      value: "general",
      badge: generalCount,
      content: (
        <>
          <div className="px-[1rem] pt-[0.5rem] bg-card">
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
          <div className="overflow-y-auto" style={{ height: 'calc(100% - 10rem)' }}>
            <MessageList threads={threads} />
          </div>
        </>
      )
    },
    {
      label: "Property Threads",
      value: "property",
      badge: propertyCount,
      content: (
        <>
          <div className="px-[1rem] pt-[0.5rem] bg-card">
            <div className="flex items-center bg-input rounded-lg px-[0.75rem] py-[0.5rem] border border-border font-sans">
              <span className="mr-[0.5rem]">
                <img src={ReiIcon} alt="Home" className="w-[1.25rem] h-[1.25rem]" />
              </span>
              <input
                type="text"
                placeholder="Search Property Threads..."
                className="flex-1 bg-transparent outline-none border-0 text-sm placeholder:text-muted-foreground font-sans"
              />
              <img src={SearchIcon} alt="Search" className="w-[1.25rem] h-[1.25rem] text-muted-foreground ml-[0.5rem]" />
            </div>
          </div>
          <div className="overflow-y-auto" style={{ height: 'calc(100% - 10rem)' }}>
            {/* Replace with property threads if needed */}
            <MessageList threads={threads} />
          </div>
        </>
      )
    }
  ];

  return (
    <div className="relative z-50">
      {/* Triangle Indicator - absolutely positioned above the popup */}
      <div className="absolute left-1/2 top-0 -translate-x-1/2  z-20 pointer-events-none" style={{ height: '1.5rem' }}>
        <img src={TriangleIndictor} alt="Triangle Indicator" className="h-[1.5rem] w-[2rem]" />
      </div>
      {/* Popup Container */}
      <div
        className={`bg-card text-popover-foreground border border-border shadow-lg transition-all duration-200 font-sans rounded-xl overflow-hidden ${
          isMobile
            ? 'inset-0 rounded-none w-full h-full fixed'
            : 'w-full max-w-[25rem] h-[53.3125rem] fixed top-[4.75rem] right-[7rem]'
        }`}
        style={{
          maxWidth: isMobile ? '100vw' : '25rem',
          maxHeight: isMobile ? '100vh' : '53.3125rem',
        }}
      >
        {/* Tabs and Actions Row */}
        
        <TabNavigation
          tabs={tabs}
          value={activeTab}
          onChange={(val) => setActiveTab(val as 'general' | 'property')}
          className="w-full"
          actions={
            <>
              <button
                className="rounded hover:bg-accent transition-colors"
                aria-label="Start new message"
              >
                <img src={MessageStart} alt="Start new message" className="h-[1.5rem] w-[1.5rem]" />
              </button>
              <button
                className="rounded hover:bg-accent transition-colors"
                aria-label={isMobile ? 'Close' : 'Expand'}
                onClick={onClose}
              >
                {isMobile ? (
                  <svg width="1.375rem" height="1.375rem" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                ) : (
                  <img src={ArrowExpand} alt="Expand" className="h-[1.5rem] w-[1.5rem]" />
                )}
              </button>
            </>
          }
        />
        </div>
      </div>
  );
};

export default MessagePopup; 