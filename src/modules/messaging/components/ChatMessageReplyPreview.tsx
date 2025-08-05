import React from 'react';
import { concatIdsWithHash, shortenString } from '@/lib/utils';
import { CornerUpLeft } from "lucide-react"
import { useGetMessageByIdQuery } from '@/redux/api/messaging/messagingApi';

interface ChatMessageReplyPreviewProps {
  replyTo: string;
  isMobile: boolean;
  isChatWindow: boolean;
  chatType?: 'one_to_one' | 'group';
  chatId: string;
  onReplyClick?: () => void;
}

const ChatMessageReplyPreview: React.FC<ChatMessageReplyPreviewProps> = ({
  replyTo,
  isMobile,
  isChatWindow,
  chatType = 'one_to_one',
  chatId,
  onReplyClick,
}) => {
  if (!replyTo) return null;

  // Fetch the actual message being replied to
  const { data: replyMessage, isLoading } = useGetMessageByIdQuery({
    chatId: chatId,
    messageId: replyTo,
    chatType
  });

  // Font size and padding for compactness
  const contentFontSize = isMobile || isChatWindow ? "text-sm" : "text-base";
  const containerPadding = isMobile || isChatWindow ? "px-4 py-2" : "px-5 py-2.5";

  const handleClick = () => {
    if (onReplyClick) {
      onReplyClick();
    }
  };

  // Use a more subtle background and left border, rounded corners
  return (
    <div
      className={`flex flex-col max-w-[90%] mb-1 cursor-pointer hover:bg-accent/50 transition-colors rounded-lg`}
      style={{
        marginLeft: isMobile || isChatWindow ? 0 : 16,
      }}
      onClick={handleClick}
    >
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground pl-2 pb-0.5">
          <span className="inline-block align-middle mr-1" aria-hidden="true">
            <CornerUpLeft className="w-3 h-3" />
          </span>
          Replying to {replyMessage?.senderName || 'message'}
        </span>
      </div>
      <div
        className={`mt-1 ml-2 mb-[-1rem] rounded-2xl bg-[#f4f6fa] dark:bg-[#23263a] ${contentFontSize} text-muted-foreground break-words ${containerPadding}`}
      >
        {isLoading ? (
          <span className="italic text-muted-foreground">Loading...</span>
        ) : replyMessage?.content || replyMessage?.message ? (
          shortenString(replyMessage.content || replyMessage.message, 80, "…")
        ) : (
          <span className="italic text-muted-foreground">Message not found</span>
        )}
      </div>
    </div>
  );
};

export default ChatMessageReplyPreview;