import React from 'react';
import { useAppDispatch, useAppSelector } from '@/redux/hook';
import ChatWindow from './ChatWindow';
import ChatView from './ChatView';
import { closeChat, minimizeChat, focusChat, closeMobileChat } from '@/redux/api/messaging/messagingSlice';
import { useIsMobile } from '@/hooks/use-mobile';

const MessagingOverlay: React.FC = () => {
  const dispatch = useAppDispatch();
  const openChats = useAppSelector(state => state.messaging.openChats);
  const activeMobileChat = useAppSelector(state => state.messaging.activeMobileChat);
  const isMobile = useIsMobile();

  // Desktop: render all open (non-minimized) chat windows
  if (!isMobile) {
    return (
      <>
        {openChats.filter(c => !c.minimized).map((c, i) => (
          <ChatWindow
            key={c.thread.id}
            thread={c.thread}
            zIndex={100 + i}
            index={i}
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
    return (
      <div className="fixed inset-0 z-[200] flex items-end">
        <div className="w-full h-[calc(100vh-3.75rem)] bg-card rounded-t-xl shadow-lg">
          <ChatView isChatWindow={false} thread={activeMobileChat} onBack={() => dispatch(closeMobileChat())} isMobile={true} />
        </div>
      </div>
    );
  }

  return null;
};

export default MessagingOverlay; 