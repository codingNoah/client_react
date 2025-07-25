import { useIsMobile } from "@/hooks/use-mobile";
import  { useState, useRef, useEffect } from "react";
import TabNavigation from "@/components/shared/TabNavigation";
import MessageList from "./MessageList";
import ArrowExpand from "@/assets/images/arrow-expand.svg?react";
import TriangleIndictor from "@/assets/images/triangle_indicator.svg?react";
import MessageStart from "@/assets/images/edit.svg?react";
import ReiIcon from "@/assets/images/homedipo_icon.svg?react";
import SearchIcon from "@/assets/images/search_icon.svg?react";
import type { Thread } from "./MessageListItem";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import {
  openChat,
  openMobileChat,
  closeInbox,
  openNewThreadWindow,
  setNewThreadType,
  setActiveMobileNewThreadType,
} from "@/redux/api/messaging/messagingSlice";

import StartThreadTypePopover from "./StartThreadTypePopover";
import { mapChatSummaryToThread } from "@/lib/utils";
import { useGetChatSummariesQuery } from "@/redux/api/messaging/messagingApi";
import InfiniteScroll from 'react-infinite-scroll-component';

interface MessagePopupProps {
  onClose?: () => void;
}

export const InboxPanel: React.FC<MessagePopupProps> = () => {
  const isMobile = useIsMobile();
  const dispatch = useAppDispatch();
  // Redux state for inbox and chats
  const inboxOpen = useAppSelector((state) => state.messaging.inboxOpen);
  const inboxExpanded = useAppSelector(
    (state) => state.messaging.inboxExpanded,
  );
  // Example counts, replace with real data as needed
  const generalCount = 3;
  const propertyCount = 2;

  // Infinite scroll state
  const [threads, setThreads] = useState<Thread[]>([]);
  const [cursor, setCursor] = useState<Record<string, any> | undefined>(undefined);
  const [hasMore, setHasMore] = useState(true);
  const lastCursorRef = useRef<string | undefined>(undefined);

  const { data, isLoading, isError } = useGetChatSummariesQuery(cursor ? { cursor } : undefined);

  // Append new threads when data changes
  useEffect(() => {
    if (data?.result) {
      setThreads((prev) => {
        const ids = new Set(prev.map(t => t.id));
        const newThreads = data.result.map(mapChatSummaryToThread).filter(t => !ids.has(t.id));
        return [...prev, ...newThreads];
      });

      const newCursor = data.lastEvaluatedKey ? JSON.stringify(data.lastEvaluatedKey) : undefined;
      // Only update cursor and hasMore if the cursor is new and not undefined
      if (newCursor && newCursor !== lastCursorRef.current) {
        setCursor(data.lastEvaluatedKey);
        lastCursorRef.current = newCursor;
        setHasMore(true);
      } else if (!data.lastEvaluatedKey) {
        setHasMore(false);
      }
    }
  }, [data]);

  const fetchMoreData = () => {
    console.log("fetchMoreData", hasMore, isLoading, data?.lastEvaluatedKey);
    if (hasMore && !isLoading && data?.lastEvaluatedKey) {
      setCursor(data.lastEvaluatedKey);
    }
  };

 
  const [activeTab, setActiveTab] = useState<"general" | "property">("general");
  const handleThreadClick = (thread: Thread) => {
    if (isMobile) {
      dispatch(openMobileChat(thread));
    } else {
      dispatch(openChat({ thread, expanded: inboxExpanded }));
    }
  };
  const handleClose = () => {
    dispatch(closeInbox());
  };
  if (!inboxOpen) return null;
  const tabs = [
    {
      label: "General Messages",
      value: "general",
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
                className="placeholder:text-muted-foreground flex-1 border-0 bg-transparent text-sm outline-none"
              />
              <SearchIcon className="text-muted-foreground ml-[0.5rem] h-[1.25rem] w-[1.25rem] dark:stroke-white" />
            </div>
          </div>
          <MessageList
            threads={threads}
            onThreadClick={handleThreadClick}
            fetchMoreData={fetchMoreData}
            hasMore={hasMore}
            isLoading={isLoading}
          />
        </>
      ),
    },
    {
      label: "Property Threads",
      value: "property",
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
                className="placeholder:text-muted-foreground flex-1 border-0 bg-transparent text-sm outline-none"
              />
              <SearchIcon className="text-muted-foreground ml-[0.5rem] h-[1.25rem] w-[1.25rem] dark:stroke-white" />
            </div>
          </div>
          <MessageList
            threads={threads}
            onThreadClick={handleThreadClick}
            fetchMoreData={() => {}}
            hasMore={false}
            isLoading={false}
          />
        </>
      ),
    },
  ];
  const [showThreadTypePopover, setShowThreadTypePopover] = useState(false);
  // Refs for click-away logic
  const starterBtnRef = useRef<HTMLButtonElement>(null); // mobile
  const popoverRef = useRef<HTMLDivElement>(null); // mobile
  const desktopStarterBtnRef = useRef<HTMLButtonElement>(null);
  const desktopPopoverRef = useRef<HTMLDivElement>(null);

  // Click-away handler for popover (mobile and desktop)
  useEffect(() => {
    if (!showThreadTypePopover) return;
    function handleClick(event: MouseEvent) {
      const target = event.target as Node;
      // Mobile button and popover
      if (starterBtnRef.current && starterBtnRef.current.contains(target))
        return;
      if (popoverRef.current && popoverRef.current.contains(target)) return;
      // Desktop button and popover
      if (
        desktopStarterBtnRef.current &&
        desktopStarterBtnRef.current.contains(target)
      )
        return;
      if (
        desktopPopoverRef.current &&
        desktopPopoverRef.current.contains(target)
      )
        return;
      setShowThreadTypePopover(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [showThreadTypePopover]);
  return (
    <div className="relative z-10">
      {/* Triangle Indicator - absolutely positioned above the popup */}
      <div
        className="pointer-events-none absolute top-0 left-1/2 z-20 -translate-x-1/2"
        style={{ height: "1.5rem" }}
      >
        {!isMobile && (
          <TriangleIndictor className="h-[1.5rem] w-[2rem] text-[#F9FAFB] dark:text-[#18181B]" />
        )}
      </div>
      {/* Popup Container */}
      <div
        className={`bg-card text-popover-foreground border-border overflow-hidden border shadow-lg transition-all duration-200 ${
          isMobile
            ? "fixed inset-0 top-[3.75rem] h-full w-full rounded-none"
            : "fixed top-[4.75rem] right-[7rem] h-[53.3125rem] w-full max-w-[25rem]"
        }`}
        style={{
          maxWidth: isMobile ? "100vw" : "25rem",
          maxHeight: isMobile ? "100vh" : "53.3125rem",
        }}
      >
        <TabNavigation
          tabs={tabs}
          value={activeTab}
          onChange={(val) => setActiveTab(val as "general" | "property")}
          className="w-full"
          actions={
            <>
              {/* Only show message starter in actions if not mobile */}
              {!isMobile && (
                <div className="relative inline-block h-[1.375rem] w-[1.375rem] md:h-[1.5rem] md:w-[1.5rem]">
                  <button
                    ref={desktopStarterBtnRef}
                    className="hover:bg-accent rounded transition-colors"
                    aria-label="Start new message"
                    onClick={() => setShowThreadTypePopover((v) => !v)}
                  >
                    <MessageStart className="h-[1.25rem] w-[1.25rem] md:h-[1.5rem] md:w-[1.5rem] dark:stroke-white" />
                  </button>
                  {showThreadTypePopover && (
                    <div ref={desktopPopoverRef}>
                      <StartThreadTypePopover
                        onSelect={(type) => {
                          if (isMobile) {
                            dispatch(setActiveMobileNewThreadType(type));
                          } else {
                            dispatch(setNewThreadType(type));
                            dispatch(openNewThreadWindow());
                          }
                          setShowThreadTypePopover(false);
                        }}
                        onClose={() => setShowThreadTypePopover(false)}
                      />
                    </div>
                  )}
                </div>
              )}
              <button
                className="hover:bg-accent rounded transition-colors"
                aria-label={isMobile ? "Close" : "Expand"}
                onClick={handleClose}
              >
                {isMobile ? (
                  <svg
                    width="1.375rem"
                    height="1.375rem"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                ) : (
                  <ArrowExpand className="h-[1.5rem] w-[1.5rem] dark:stroke-white" />
                )}
              </button>
            </>
          }
        />
        {/* Floating action button for mobile */}
        {isMobile && (
          <div className="fixed right-6 bottom-6 z-50">
            <div className="relative">
              <button
                ref={starterBtnRef}
                className="bg-primary hover:bg-primary/90 focus:ring-primary flex items-center justify-center rounded-full p-4 text-white shadow-lg transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-none"
                aria-label="Start new message"
                onClick={() => setShowThreadTypePopover((v) => !v)}
              >
                <MessageStart className="h-6 w-6 dark:stroke-white" />
              </button>
              {showThreadTypePopover && (
                <div
                  ref={popoverRef}
                  className="fixed right-6 bottom-52 z-50 w-max min-w-[12rem]"
                >
                  <StartThreadTypePopover
                    onSelect={(type) => {
                      dispatch(setActiveMobileNewThreadType(type));
                      setShowThreadTypePopover(false);
                    }}
                    onClose={() => setShowThreadTypePopover(false)}
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InboxPanel;
