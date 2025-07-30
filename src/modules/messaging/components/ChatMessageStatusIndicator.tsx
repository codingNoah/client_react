import React from 'react';
import type { ChatMessageStatus } from '../types/chatMessage';
import Read from '@/assets/images/eye.svg?react';
import Sent from '@/assets/images/tick.svg?react';
import Pending from '@/assets/images/pending_clock.svg?react';
import Failed from '@/assets/images/failure.svg?react';
import Delivered from '@/assets/images/double_tick.svg?react';


interface ChatMessageStatusIndicatorProps {
  status?: ChatMessageStatus;
}

const ChatMessageStatusIndicator: React.FC<ChatMessageStatusIndicatorProps> = ({ status }) => {
  if (!status) return null;
  const statusStyle = 'inline w-4 h-4 align-text-bottom text-muted-foreground';
  switch (status) {
    case 'pending':
      return <Pending className={statusStyle} />;
    case 'sent':
      return <Sent className={statusStyle} />;
      break;
    case 'delivered':
      return <Delivered className={statusStyle} />;
    case 'read':
      return <Read className={statusStyle} />;
      break;
    case 'failed':
      return <Failed className={statusStyle} />;
    default:
      return null;
  }
};

export default ChatMessageStatusIndicator; 