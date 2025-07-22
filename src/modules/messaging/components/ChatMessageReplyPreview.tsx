import React from 'react';
import type { ChatMessage } from '../types/chatMessage';
import { shortenString } from '@/lib/utils';
import { CornerUpLeft } from "lucide-react"

interface ChatMessageReplyPreviewProps {
  replyTo: ChatMessage;
  isMobile: boolean;
  isChatWindow: boolean;
}

const ChatMessageReplyPreview: React.FC<ChatMessageReplyPreviewProps> = ({
  replyTo,
  isMobile,
  isChatWindow,
}) => {
  if (!replyTo) return null;

  // Font size and padding for compactness
  const contentFontSize = isMobile || isChatWindow ? "text-sm" : "text-base";
  const containerPadding = isMobile || isChatWindow ? "px-4 py-2" : "px-5 py-2.5";

  // Use a more subtle background and left border, rounded corners
  return (
    <div
      className={`flex flex-col max-w-[90%] mb-1`}
      style={{
        marginLeft: isMobile || isChatWindow ? 0 : 16,
      }}
    >
      <div
        className="flex items-center gap-2"
      >
        <span className="text-xs text-muted-foreground pl-2 pb-0.5">
          <span className="inline-block align-middle mr-1" aria-hidden="true"><CornerUpLeft/></span>
          You replied to <b>{ replyTo.senderId}</b>
        </span>
      </div>
      <div
        className={`mt-1 ml-2 mb-[-1rem] rounded-2xl bg-[#f4f6fa] dark:bg-[#23263a] ${contentFontSize} text-muted-foreground break-words ${containerPadding}`}
      >
        {replyTo.content
          ? shortenString(replyTo.content, 80, "…")
          : <span className="italic text-muted-foreground">No message</span>}
      </div>
    </div>
  );
};

export default ChatMessageReplyPreview;