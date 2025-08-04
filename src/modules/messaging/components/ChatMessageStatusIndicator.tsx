import React from 'react';
import type { ChatMessageStatus } from '../types/chatMessage';
import Read from '@/assets/images/eye.svg?react';
import Sent from '@/assets/images/tick.svg?react';
import Pending from '@/assets/images/pending_clock.svg?react';
import Failed from '@/assets/images/failure.svg?react';
import Delivered from '@/assets/images/double_tick.svg?react';
import clsx from 'clsx';


interface ChatMessageStatusIndicatorProps {
  status?: ChatMessageStatus;
  className?: string;
}

const ChatMessageStatusIndicator: React.FC<ChatMessageStatusIndicatorProps> = ({ status, className }) => {
  if (!status) return null;
  const statusStyle = clsx('inline w-4 h-4 align-text-bottom', className);
  switch (status) {
    case 'pending':
      return <Pending className={statusStyle} />;
    case 'sent':
      return <Sent className={statusStyle} />;
    case 'delivered':
      return <Delivered className={statusStyle} />;
    case 'read':
      return <Read className={statusStyle} />;  
    case 'failed':
      return <Failed className={statusStyle} />;
    default:
      return null;
  }
};

export default ChatMessageStatusIndicator; 