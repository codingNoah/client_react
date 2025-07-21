import { useSelector } from 'react-redux';
import MinimizedChatItem from '@/modules/messaging/components/MinimizedChatItem';
import type { RootState } from '@/redux/store';

const MinimizedChatsBar: React.FC = () => {
  const minimizedChats = useSelector((state: RootState) =>
    state.messaging.openChats.filter(c => c.minimized)
  );

  if (minimizedChats.length === 0) return null;

  return (
    <div
      className="fixed bottom-6 right-6 flex flex-col gap-3 z-[1000]"
    >
      {minimizedChats.map(chat => (
        <MinimizedChatItem key={chat.thread.id} chat={chat} />
      ))}
    </div>
  );
};

export default MinimizedChatsBar; 