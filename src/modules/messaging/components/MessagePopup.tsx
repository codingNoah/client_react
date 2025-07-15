import { useIsMobile } from '@/hooks/use-mobile';

interface MessagePopupProps {
  onClose: () => void;
}

export const MessagePopup: React.FC<MessagePopupProps> = ({ onClose }) => {
  const isMobile = useIsMobile();

  return (
    <div
      className={`fixed z-50 bg-white border shadow-lg transition-all duration-200 ${
        isMobile
          ? 'inset-0 rounded-none w-full h-full' // Fullscreen on mobile
          : 'top-16 right-4 w-[400px] h-[600px] rounded-lg' // Floating panel on desktop
      }`}
      style={{ maxWidth: isMobile ? '100vw' : 400, maxHeight: isMobile ? '100vh' : 600 }}
    >
      {/* Header */}
      <div className="flex justify-between items-center p-4 border-b bg-gray-50">
        <span className="font-semibold">Messages</span>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 p-1 rounded transition-colors"
          aria-label="Close messages"
        >
          &times;
        </button>
      </div>
      {/* Content */}
      <div className="p-4 overflow-y-auto h-[calc(100%-56px)]">
        {/* TODO: Add message list, search, tabs, etc. */}
        <div className="text-center text-gray-400 mt-20">No messages yet.</div>
      </div>
    </div>
  );
};

export default MessagePopup; 