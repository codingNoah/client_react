import React from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import ChatWindow from "./ChatWindow";
import ChatView from "./ChatView";
import MinimizedChatItem from './MinimizedChatItem';
import InboxModal from "./InboxModal";
import {
  closeChat,
  minimizeChat,
  focusChat,
  closeMobileChat,
  restoreMobileChat,
} from "@/redux/api/messaging/messagingSlice";
import { useIsMobile } from "@/hooks/use-mobile";
import NewThreadChatWindow from "./NewThreadChatWindow";
import { closeNewThreadWindow } from "@/redux/api/messaging/messagingSlice";

const MessagingOverlay: React.FC = () => {
  const dispatch = useAppDispatch();
  const openChats = useAppSelector((state) => state.messaging.openChats);
  const openWindows = useAppSelector((state) => state.messaging.openWindows);
  const activeMobileChat = useAppSelector(
    (state) => state.messaging.activeMobileChat,
  );
  const activeMobileNewThreadType = useAppSelector(
    (state) => state.messaging.activeMobileNewThreadType,
  );
  const isMobile = useIsMobile();
  const newThreadWindowOpen = useAppSelector(
    (state) => state.messaging.newThreadWindowOpen,
  );
  const newThreadType = useAppSelector(
    (state) => state.messaging.newThreadType,
  );
  const minimizedMobileChats = useAppSelector(state => state.messaging.minimizedMobileChats);
  const inboxModalOpen = useAppSelector(state => state.messaging.inboxModalOpen);

  // Render InboxModal if open (desktop only)
  if (inboxModalOpen) {
    return <InboxModal />;
  }

  // Mobile: render NewThreadChatWindow fullscreen if activeMobileNewThreadType is set
  if (isMobile && activeMobileNewThreadType) {
    return (
      <div className="fixed inset-0 top-[3.75rem] z-[200] flex items-end">
        <div className="bg-card h-full w-full rounded-t-xl shadow-lg">
          <NewThreadChatWindow
            onClose={() =>
              dispatch({ type: "messaging/clearActiveMobileNewThreadType" })
            }
            threadType={activeMobileNewThreadType as "property" | "general"}
            index={0}
          />
        </div>
      </div>
    );
  }

  // Mobile: render modal ChatView if active
  if (isMobile && activeMobileChat) {
    return (
      <div className="fixed inset-x-0 top-[3.75rem] z-[20] flex h-[calc(100dvh-3.75rem)] flex-col bg-background">
        <div className="bg-card flex-1 w-100vw rounded-t-xl shadow-lg overflow-hidden">
          <ChatView
            isChatWindow={false}
            thread={activeMobileChat}
            onBack={() => dispatch(closeMobileChat())}
            isMobile={true}
          />
        </div>
      </div>
    );
  }

  // Mobile: render minimized chats bar
  if (isMobile && minimizedMobileChats.length > 0) {
    return (
      <div className="fixed bottom-6 right-6 z-[1000] flex gap-3">
        {minimizedMobileChats.map(chat => (
          <MinimizedChatItem key={chat.id} chat={chat} isMobile={true} />
        ))}
      </div>
    );
  }

  // Desktop: render all open windows in order
  if (!isMobile) {
    return (
      <>
        {openWindows.map((win, i) => {
          if (win.type === "chat") {
            const chat = openChats.find((c) => String(c.thread.id) === win.id);
            if (!chat || chat.minimized) return null;
            return (
              <ChatWindow
                key={win.id}
                thread={chat.thread}
                zIndex={100 + i}
                index={i}
                onClose={() => dispatch(closeChat(chat.thread.id!))}
                onMinimize={() => dispatch(minimizeChat(chat.thread.id!))}
                onFocus={() => dispatch(focusChat(chat.thread.id!))}
              />
            );
          } else if (
            win.type === "new-thread" &&
            newThreadWindowOpen &&
            newThreadType
          ) {
            return (
              <NewThreadChatWindow
                key="new-thread"
                onClose={() => dispatch(closeNewThreadWindow())}
                threadType={newThreadType as "property" | "general"}
                index={i}
              />
            );
          }
          return null;
        })}
      </>
    );
  }

  return null;
};

export default MessagingOverlay;
