import React from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import ChatWindow from "./ChatWindow";
import ChatView from "./ChatView";
import {
  closeChat,
  minimizeChat,
  restoreChat,
  focusChat,
  closeMobileChat,
} from "@/redux/api/messaging/messagingSlice";
import { useIsMobile } from "@/hooks/use-mobile";

const MessagingOverlay: React.FC = () => {
  const dispatch = useAppDispatch();
  const openChats = useAppSelector((state) => state.messaging.openChats);
  const activeMobileChat = useAppSelector(
    (state) => state.messaging.activeMobileChat,
  );
  const isMobile = useIsMobile();

  // Debug logging
  console.log("MessagingOverlay render:", {
    openChats,
    activeMobileChat,
    isMobile,
    openChatsLength: openChats.length,
  });

  // Desktop: render all open chat windows
  if (!isMobile) {
    console.log("Rendering desktop chat windows:", openChats.length);
    return (
      <>
        {openChats.map((c, i) => (
          <ChatWindow
            key={c.thread.id}
            thread={c.thread}
            minimized={c.minimized}
            zIndex={100 + i}
            index={i} // Pass the index for horizontal positioning
            onClose={() => dispatch(closeChat(c.thread.id!))}
            onMinimize={() => dispatch(minimizeChat(c.thread.id!))}
            onFocus={() => dispatch(focusChat(c.thread.id!))}
          />
        ))}
      </>
    );
  }

  // Mobile: render modal ChatView if active
  if (isMobile && activeMobileChat) {
    console.log("Rendering mobile chat modal");
    return (
      <div className="fixed inset-0 z-[200] flex items-end">
        <div className="bg-card h-[calc(100vh-3.75rem)] w-full rounded-t-xl shadow-lg">
          <ChatView
            thread={activeMobileChat}
            onBack={() => dispatch(closeMobileChat())}
            isMobile={true}
          />
        </div>
      </div>
    );
  }

  console.log("MessagingOverlay returning null");
  return null;
};

export default MessagingOverlay;
