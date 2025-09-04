import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { ChevronDown, List, LayoutGrid } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  ToggleGroup,
  ToggleGroupItem,
} from '@/components/ui/toggle-group';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import type { ConnectionData } from './types';
import ConnectionRow from './components/ConnectionRow';
import Profile1Image from '@/assets/profile-1.jpg';

const mockData: ConnectionData = {
  requests: [
    {
      id: '1',
      user: {
        id: 'user-1',
        name: 'Juan Attwood',
        avatar: Profile1Image,
        location: 'Lansing, MI',
        role: 'Acquisitions',
        connectionDegree: '2nd'
      },
      timestamp: '5 minutes ago',
      status: 'pending',
      mutualConnections: [
        { id: 'mutual-1', name: 'Edward Evans', avatar: Profile1Image },
        { id: 'mutual-2', name: 'John Smith', avatar: Profile1Image },
        { id: 'mutual-3', name: 'Sarah Johnson', avatar: Profile1Image },
        { id: 'mutual-4', name: 'Mike Davis', avatar: Profile1Image }
      ]
    },
    {
      id: '2',
      user: {
        id: 'user-2',
        name: 'James Phillips',
        avatar: Profile1Image,
        location: 'Lansing, MI',
        role: 'Acquisitions',
        connectionDegree: '2nd'
      },
      timestamp: '10 minutes ago',
      status: 'pending',
      mutualConnections: []
    },
    {
      id: '3',
      user: {
        id: 'user-3',
        name: 'Zhanatan Donaldson',
        avatar: Profile1Image,
        location: 'Lansing, MI',
        role: 'Acquisitions',
        connectionDegree: '2nd'
      },
      timestamp: '15 minutes ago',
      status: 'pending',
      mutualConnections: []
    },
    {
      id: '4',
      user: {
        id: 'user-4',
        name: 'Jacques Babcock',
        avatar: Profile1Image,
        location: 'Lansing, MI',
        role: 'Acquisitions',
        connectionDegree: '2nd'
      },
      timestamp: '20 minutes ago',
      status: 'pending',
      mutualConnections: [
        { id: 'mutual-5', name: 'Brendan Carroll', avatar: Profile1Image },
        { id: 'mutual-6', name: 'Lisa Wilson', avatar: Profile1Image },
        { id: 'mutual-7', name: 'Robert Brown', avatar: Profile1Image },
        { id: 'mutual-8', name: 'Carl Murphy', avatar: Profile1Image }
      ]
    }
  ],
  suggestions: [
    {
      id: 'suggestion-1',
      user: {
        id: 'user-5',
        name: 'Juan Attwood',
        avatar: Profile1Image,
        location: 'Lansing, MI',
        role: 'Acquisitions',
        connectionDegree: '2nd'
      },
      mutualConnections: [
        { id: 'mutual-9', name: 'Edward Evans', avatar: Profile1Image },
        { id: 'mutual-10', name: 'John Smith', avatar: Profile1Image },
        { id: 'mutual-11', name: 'Sarah Johnson', avatar: Profile1Image },
        { id: 'mutual-12', name: 'Mike Davis', avatar: Profile1Image }
      ]
    },
    {
      id: 'suggestion-2',
      user: {
        id: 'user-6',
        name: 'James Phillips',
        avatar: Profile1Image,
        location: 'Lansing, MI',
        role: 'Acquisitions',
        connectionDegree: '2nd'
      },
      mutualConnections: [
        { id: 'mutual-13', name: 'Rebecca Fleming', avatar: Profile1Image },
        { id: 'mutual-14', name: 'David Brown', avatar: Profile1Image },
        { id: 'mutual-15', name: 'Jennifer Wilson', avatar: Profile1Image },
        { id: 'mutual-16', name: 'Michael Brown', avatar: Profile1Image }
      ]
    },
    {
      id: 'suggestion-3',
      user: {
        id: 'user-7',
        name: 'Zhanatan Donaldson',
        avatar: Profile1Image,
        location: 'Lansing, MI',
        role: 'Acquisitions',
        connectionDegree: '2nd'
      },
      mutualConnections: [
        { id: 'mutual-17', name: 'Juan Attwood', avatar: Profile1Image },
        { id: 'mutual-18', name: 'James Phillips', avatar: Profile1Image },
        { id: 'mutual-19', name: 'Zhanatan Donaldson', avatar: Profile1Image },
        { id: 'mutual-20', name: 'Jacques Babcock', avatar: Profile1Image }
      ]
    },
    {
      id: 'suggestion-4',
      user: {
        id: 'user-8',
        name: 'Jacques Babcock',
        avatar: Profile1Image,
        location: 'Lansing, MI',
        role: 'Acquisitions',
        connectionDegree: '2nd'
      },
      mutualConnections: [
        { id: 'mutual-21', name: 'Brendan Carroll', avatar: Profile1Image },
        { id: 'mutual-22', name: 'Lisa Wilson', avatar: Profile1Image },
        { id: 'mutual-23', name: 'Robert Brown', avatar: Profile1Image },
        { id: 'mutual-24', name: 'Carl Murphy', avatar: Profile1Image }
      ]
    }
  ],
  summary: {
    pending: 4,
    accepted: 0,
    declined: 0,
    suggestions: 4
  }
};

const tabLinks = [
  { id: 'requests', label: 'Connection Requests', count: 7 },
  { id: 'sent', label: 'Sent Requests', count: 0 },
  { id: 'declined', label: 'Declined', count: 0 },
];

const ConnectionTabsMobile = ({ activeTab, setActiveTab }: { activeTab: string; setActiveTab: (tab: 'requests' | 'sent' | 'declined') => void }) => {
  const activeLink = tabLinks.find(link => link.id === activeTab);

  return (
    <div className="flex items-center justify-between pl-2">
      <span className="text-foreground text-lg font-semibold font-['Poppins'] whitespace-nowrap">
        {activeLink?.label}
        {activeLink?.count !== undefined && (
          <Badge className="bg-[#E6F0FF] text-blue-600 ml-2 !rounded-[4px] !py-[1px] !px-[6px] !w-[18px] !h-[16px] text-sm font-medium">
            {activeLink.count}
          </Badge>
        )}
      </span>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="flex items-center gap-2">
            <ChevronDown className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 overflow-hidden">
          {tabLinks.map((link) => {
            const isActive = activeTab === link.id;
            return (
              <DropdownMenuItem 
                key={link.id} 
                onClick={() => setActiveTab(link.id as 'requests' | 'sent' | 'declined')}
                className={cn("flex w-full items-center justify-between cursor-pointer whitespace-nowrap", {
                  "bg-primary text-primary-foreground": isActive,
                })}
              >
                <span className="font-['Poppins']">{link.label}</span>
                <Badge 
                  variant={isActive ? "default" : "secondary"}
                  className={cn(
                    "!rounded-[4px] !py-[1px] !px-[6px] !w-[18px] !h-[16px] text-sm font-medium",
                    isActive 
                      ? "bg-[#E6F0FF] text-blue-600" 
                      : "bg-[#F2F2F7] text-gray-600"
                  )}
                >
                  {link.count}
                </Badge>
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default function ConnectionPage() {
  const [activeTab, setActiveTab] = useState<'requests' | 'sent' | 'declined'>('requests');
  const [view, setView] = useState<'list' | 'grid'>('list');
  const [connectionData, setConnectionData] = useState<ConnectionData>(mockData);
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  const handleAccept = (id: string) => {
    console.log('Accept connection:', id);
    // TODO: Implement accept logic
  };

  const handleDecline = (id: string) => {
    console.log('Decline connection:', id);
    // TODO: Implement decline logic
  };

  const handleInvite = (id: string) => {
    console.log('Invite to connect:', id);
    // TODO: Implement invite logic
  };

  const handleViewProfile = (id: string) => {
    console.log('View profile:', id);
    // TODO: Implement view profile logic
  };

  const handleShare = (id: string) => {
    console.log('Share profile:', id);
    // TODO: Implement share logic
  };

  const handleMore = (id: string) => {
    console.log('More options:', id);
    // TODO: Implement more options logic
  };

  return (
    <div className="min-h-screen bg-white dark:bg-background font-['Poppins'] w-full lg:p-4 dark:border dark:border-border overflow-x-hidden sm:overflow-x-hidden lg:overflow-x-visible rounded-lg ">
      <div className="max-w-none mx-auto overflow-x-hidden sm:overflow-x-hidden lg:overflow-x-visible">
                         {/* Tabs */}
        <div className="hidden lg:flex border-b border-border mb-6 w-full items-center justify-between">
          <div className="flex">
                     <button
             onClick={() => setActiveTab('requests')}
             className="px-0 py-0"
           >
             <div className={cn(
               'flex items-center gap-2 font-["Poppins"] font-medium text-lg leading-[28px] transition-colors',
               activeTab === 'requests'
                 ? '!h-[44px] !pb-4 text-[#000823] dark:text-white !border-b-2 !border-[#1179EC] dark:!border-[#1179EC]'
                 : '!h-[44px] !pb-4 text-[#6B7080] dark:text-[#6B7080] border-transparent hover:text-foreground'
             )}>
               <span>Connection Requests</span>
               <span className={cn(
                 "text-sm font-medium !rounded-[4px] !py-[1px] !px-[6px]",
                 activeTab === 'requests'
                   ? "!w-[18px] !h-[16px] bg-[#E6F0FF] text-blue-600 dark:bg-[#E6F0FF] dark:text-blue-600"
                   : "!w-[19px] !h-[16px] bg-[#F2F2F7] text-gray-600 dark:bg-[#F2F2F7] dark:text-gray-600"
               )}>
                 7
               </span>
             </div>
           </button>
           <button
             onClick={() => setActiveTab('sent')}
             className="px-4 py-0"
           >
             <div className={cn(
               'flex items-center gap-2 font-["Poppins"] font-medium text-lg leading-[28px] transition-colors',
               activeTab === 'sent'
                 ? '!h-[44px] !pb-4 text-[#000823] dark:text-white !border-b-2 !border-[#1179EC] dark:!border-[#1179EC]'
                 : '!h-[44px] !pb-4 text-[#6B7080] dark:text-[#6B7080] border-transparent hover:text-foreground'
             )}>
              <span>Sent Requests</span>
              <span className={cn(
                "text-sm font-medium !rounded-[4px] !py-[1px] !px-[6px]",
                activeTab === 'sent'
                  ? "!w-[18px] !h-[16px] bg-[#E6F0FF] text-blue-600 dark:bg-[#E6F0FF] dark:text-blue-600"
                  : "!w-[19px] !h-[16px] bg-[#F2F2F7] text-gray-600 dark:bg-[#F2F2F7] dark:text-gray-600"
              )}>
                0
              </span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('declined')}
            className="px-4 py-0"
          >
            <div className={cn(
              'flex items-center gap-2 font-["Poppins"] font-medium text-lg leading-[28px] transition-colors',
              activeTab === 'declined'
                ? '!h-[44px] !pb-4 text-[#000823] dark:text-white !border-b-2 !border-[#1179EC] dark:!border-[#1179EC]'
                : '!h-[44px] !pb-4 text-[#6B7080] dark:text-[#6B7080] border-transparent hover:text-foreground'
            )}>
             <span>Declined</span>
             <span className={cn(
               "text-sm font-medium !rounded-[4px] !py-[1px] !px-[6px]",
               activeTab === 'declined'
                 ? "!w-[18px] !h-[16px] bg-[#E6F0FF] text-blue-600 dark:bg-[#E6F0FF] dark:text-blue-600"
                 : "!w-[19px] !h-[16px] bg-[#F2F2F7] text-gray-600 dark:bg-[#F2F2F7] dark:text-gray-600"
             )}>
               0
             </span>
           </div>
         </button>
          </div>
          
          {/* Toggle Group */}
          <ToggleGroup
            type="single"
            value={view}
            onValueChange={(value) => value && setView(value as 'list' | 'grid')}
            variant="outline"
            className="bg-background h-10"
          >
            <ToggleGroupItem
              value="list"
              aria-label="Switch to list view"
              className="data-[state=on]:text-primary px-3"
            >
              <List className="h-5 w-5" />
            </ToggleGroupItem>
            <ToggleGroupItem
              value="grid"
              aria-label="Switch to grid view"
              className="data-[state=on]:text-primary px-3"
            >
              <LayoutGrid className="h-5 w-5" />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        {/* Mobile Tabs */}
        <div className="lg:hidden mb-2">
          <ConnectionTabsMobile activeTab={activeTab} setActiveTab={setActiveTab} />
        </div>

        {/* Connection Requests Tab */}
        {activeTab === 'requests' && (
          <div className="space-y-4">
            {/* Connection Requests */}
            <div className="space-y-4">
              {connectionData.requests.map((request) => (
                <ConnectionRow
                  key={request.id}
                  connection={request}
                  onAccept={handleAccept}
                  onDecline={handleDecline}
                  onViewProfile={handleViewProfile}
                  onShare={handleShare}
                  onMore={handleMore}
                  size="md"
                />
              ))}
            </div>

            {/* Suggestions Section */}
            <div className="">
              <h3 className="text-lg font-semibold text-foreground dark:text-foreground mb-4">
                People You May Know
              </h3>
              <div className="space-y-4">
                {connectionData.suggestions.map((suggestion) => (
                  <ConnectionRow
                    key={suggestion.id}
                    suggestion={suggestion}
                    onInvite={handleInvite}
                    onViewProfile={handleViewProfile}
                    onShare={handleShare}
                    onMore={handleMore}
                    size="md"
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Sent Requests Tab */}
        {activeTab === 'sent' && (
          <div className="space-y-4">
            <div className="text-center py-8 text-muted-foreground">
              <p>No sent requests to display</p>
            </div>
          </div>
        )}

        {/* Declined Tab */}
        {activeTab === 'declined' && (
          <div className="space-y-4">
            <div className="text-center py-8 text-muted-foreground">
              <p>No declined requests to display</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

