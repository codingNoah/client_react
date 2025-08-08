import React, { useState, useRef, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import TabNavigation from "@/components/shared/TabNavigation";
import MessageList from "./MessageList";
import ChatView from "./ChatView";
import MessageStart from "@/assets/images/edit.svg?react";
import SearchIcon from "@/assets/images/search_icon.svg?react";
import ReiIcon from "@/assets/images/homedipo_icon.svg?react";
import ReiLogo from "@/assets/rei_logo.svg?react";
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
  SheetContent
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

  console.log("Here threads from inbox modal", threads);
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

  const generalThreads = threads
  const propertyThreads = threads

  const tabs = [
    {
      value: "general",
      label: "General Messages",
      badge: generalCount,
      content: (
        <>
          <div className="bg-card px-[1rem] pt-[0.5rem]">
            <div className="bg-input border-border flex items-center rounded-lg border px-[0.75rem] py-[0.5rem]">
              <span className="mr-[0.5rem]">
                <ReiIcon className="h-[1.25rem] w-[1.25rem]" />
              </span>
              <input
                type="text"
                placeholder="Search Messages..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="placeholder:text-muted-foreground flex-1 border-0 bg-transparent text-sm outline-none"
              />
              <SearchIcon className="text-muted-foreground ml-[0.5rem] h-[1.25rem] w-[1.25rem] dark:stroke-white" />
            </div>
          </div>
          <MessageList
            threads={generalThreads}
            onThreadClick={handleThreadClick}
            fetchMoreData={fetchMoreData}
            hasMore={hasMore}
            isLoading={isLoading || isLoadingMore}
            isError={isError}
            selectedThreadId={selectedModalThread?.id}
          />
        </>
      ),
    },
    {
      value: "property",
      label: "Property Threads",
      badge: propertyCount,
      content: (
        <>
          <div className="bg-card px-[1rem] pt-[0.5rem]">
            <div className="bg-input border-border flex items-center rounded-lg border px-[0.75rem] py-[0.5rem]">
              <span className="mr-[0.5rem]">
                <ReiIcon className="h-[1.25rem] w-[1.25rem]" />
              </span>
              <input
                type="text"
                placeholder="Search Property Threads..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="placeholder:text-muted-foreground flex-1 border-0 bg-transparent text-sm outline-none"
              />
              <SearchIcon className="text-muted-foreground ml-[0.5rem] h-[1.25rem] w-[1.25rem] dark:stroke-white" />
            </div>
          </div>
          <MessageList
            threads={propertyThreads}
            onThreadClick={handleThreadClick}
            fetchMoreData={fetchMoreData}
            hasMore={hasMore}
            isLoading={isLoading || isLoadingMore}
            isError={isError}
            selectedThreadId={selectedModalThread?.id}
          />
        </>
      ),
    },
  ];

  return (
    <>
      {!isMobile && (
        <Sheet open={isSheetOpen} onOpenChange={handleOpenChange}>
          <SheetContent 
            side="right" 
            className="p-0 !max-w-[62vw] overflow-y-hidden [&>button]:hidden"
          >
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
                        <ReiLogo className="h-16 w-44 mx-auto text-muted-foreground" />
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
              <div className="w-1/3 border-l bg-card border-border flex flex-col">
                <TabNavigation
                  tabs={tabs}
                  value={activeTab}
                  onChange={(val) => setActiveTab(val as "general" | "property")}
                  className="w-full"
                  actions={
                    <>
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
                    </>
                  }
                />
              </div>
            </div>
          </SheetContent>
        </Sheet>
      )}
    </>
  );
};

export default InboxModal; 