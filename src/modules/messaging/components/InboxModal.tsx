import React, { useState, useRef, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import TabNavigation from "@/components/shared/TabNavigation";
import MessageList from "./MessageList";
import ChatView from "./ChatView";
import MessageStart from "@/assets/images/edit.svg?react";
import SearchIcon from "@/assets/images/search_icon.svg?react";
import ReiIcon from "@/assets/images/homedipo_icon.svg?react";
import type { Thread } from "@/modules/messaging/types/thread";
import {
  closeInboxModal,
  setSelectedModalThread,
  openNewThreadWindow,
  setNewThreadType,
} from "@/redux/api/messaging/messagingSlice";
import StartThreadTypePopover from "./StartThreadTypePopover";
import { mapChatSummaryToThread } from "@/lib/utils";
import { useChatSummaries } from "@/hooks/useMessaging";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface InboxModalProps {
  onClose?: () => void;
}

export const InboxModal: React.FC<InboxModalProps> = () => {
  const isMobile = useIsMobile();
  const dispatch = useAppDispatch();
  const inboxModalOpen = useAppSelector((state) => state.messaging.inboxModalOpen);
  const selectedModalThread = useAppSelector((state) => state.messaging.selectedModalThread);

  // Local state to manage sheet animation
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  // Sync local state with Redux state
  useEffect(() => {
    setIsSheetOpen(inboxModalOpen);
  }, [inboxModalOpen]);

  const generalCount = 4;
  const propertyCount = 3;

  // Use the new chat summaries hook
  const {
    chatSummaries,
    isLoading,
    isLoadingMore,
    isError,
    hasMore,
    loadMoreChatSummaries,
  } = useChatSummaries();

  // Convert chat summaries to threads
  const threads = chatSummaries.map(mapChatSummaryToThread);

  const fetchMoreData = () => {
    if (hasMore && !isLoading && !isLoadingMore) {
      loadMoreChatSummaries();
    }
  };

  const [activeTab, setActiveTab] = useState<"general" | "property">("general");
  const [showThreadTypePopover, setShowThreadTypePopover] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const starterBtnRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const handleThreadClick = (thread: Thread) => {
    dispatch(setSelectedModalThread(thread));
  };

  const handleClose = () => {
    dispatch(closeInboxModal());
  };

  const handleBackToInbox = () => {
    dispatch(setSelectedModalThread(null));
  };

  const handleOpenChange = (open: boolean) => {
    setIsSheetOpen(open);
    if (!open) {
      // Close Redux state after animation completes
      setTimeout(() => {
        dispatch(closeInboxModal());
      }, 300);
    }
  };

  // Close popover when clicking outside
  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node) &&
        starterBtnRef.current &&
        !starterBtnRef.current.contains(event.target as Node)
      ) {
        setShowThreadTypePopover(false);
      }
    }

    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Filter threads based on search query
  const filteredThreads = threads.filter((thread) => {
    if (!searchQuery) return true;
    const searchLower = searchQuery.toLowerCase();
    return (
      thread.names.toLowerCase().includes(searchLower) ||
      thread.lastMessage?.toLowerCase().includes(searchLower)
    );
  });

  // Filter threads by type
  const generalThreads = filteredThreads.filter((thread) => thread.type === "general");
  const propertyThreads = filteredThreads.filter((thread) => thread.type === "property");

  const tabs = [
    {
      value: "general",
      label: `General Messages ${generalCount}`,
      count: generalCount,
    },
    {
      value: "property",
      label: `Property Threads ${propertyCount}`,
      count: propertyCount,
    },
  ];

  return (
    <>
      {!isMobile && (
        <Sheet open={isSheetOpen} onOpenChange={handleOpenChange}>
          <SheetContent 
            side="right" 
            className="w-[90vw] max-w-6xl p-0 !w-[90vw] !max-w-6xl"
          >
            {/* Header */}
            <SheetHeader className="border-border flex items-center justify-between border-b p-4 bg-background">
              <div className="flex items-center gap-3">
                <SheetTitle className="text-lg font-semibold">Messages</SheetTitle>
                <div className="bg-muted text-muted-foreground rounded-full px-2 py-1 text-xs">
                  {filteredThreads.length} conversations
                </div>
              </div>
              <div className="flex items-center gap-2">
                {/* Search */}
                <div className="relative">
                  <SearchIcon className="text-muted-foreground absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search messages..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-muted/50 border-border text-foreground placeholder-muted-foreground h-9 w-64 rounded-md border pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                {/* New Message Button */}
                <div className="relative">
                  <button
                    ref={starterBtnRef}
                    className="hover:bg-accent rounded transition-colors p-2"
                    aria-label="Start new message"
                    onClick={() => setShowThreadTypePopover((v) => !v)}
                  >
                    <MessageStart className="h-5 w-5 dark:stroke-white" />
                  </button>
                  {showThreadTypePopover && (
                    <div ref={popoverRef} className="absolute right-0 top-full z-50 mt-2">
                      <StartThreadTypePopover
                        onSelect={(type) => {
                          dispatch(setNewThreadType(type));
                          dispatch(openNewThreadWindow());
                          setShowThreadTypePopover(false);
                          dispatch(closeInboxModal());
                        }}
                        onClose={() => setShowThreadTypePopover(false)}
                      />
                    </div>
                  )}
                </div>
              </div>
            </SheetHeader>

            {/* Content - Split Layout */}
            <div className="flex h-full">
              {/* Left Panel - Chat View or Placeholder (2/3 width) */}
              <div className="w-2/3 flex flex-col">
                {selectedModalThread ? (
                  /* Chat View when thread is selected */
                  <ChatView
                    thread={selectedModalThread}
                    onBack={handleBackToInbox}
                    isMobile={false}
                    isChatWindow={false}
                  />
                ) : (
                  /* Placeholder when no thread is selected */
                  <div className="flex-1 flex items-center justify-center bg-muted/20">
                    <div className="text-center">
                      <div className="mb-4">
                        <ReiIcon className="h-16 w-16 mx-auto text-muted-foreground" />
                      </div>
                      <h3 className="text-lg font-semibold text-foreground mb-2">
                        No messages yet!
                      </h3>
                      <p className="text-muted-foreground">
                        Break the silence and start a conversation!
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Panel - Inbox (1/3 width) */}
              <div className="w-1/3 border-l border-border flex flex-col">
                {/* Tabs */}
                <div className="border-border border-b px-4">
                  <TabNavigation
                    tabs={tabs}
                    value={activeTab}
                    onChange={(val) => setActiveTab(val as "general" | "property")}
                    className="w-full"
                  />
                </div>

                {/* Message List */}
                <div className="flex-1 overflow-hidden">
                  <MessageList
                    threads={activeTab === "general" ? generalThreads : propertyThreads}
                    onThreadClick={handleThreadClick}
                    fetchMoreData={fetchMoreData}
                    hasMore={hasMore}
                    isLoading={isLoading}
                    isError={isError}
                  />
                </div>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      )}
    </>
  );
};

export default InboxModal; 