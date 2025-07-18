import React from 'react';
import type { ChatMessageStatus } from '../types/chatMessage';
import Delivered from '@/assets/images/delivered.svg';
import Read from '@/assets/images/message_eye.svg';
import Sent from '@/assets/images/tick.svg';
import Pending from '@/assets/images/pending.svg';
import Failed from '@/assets/images/failure.svg';
import DoubleTick from '@/assets/images/double_tick.svg';


interface ChatMessageStatusIndicatorProps {
  status?: ChatMessageStatus;
}

const ChatMessageStatusIndicator: React.FC<ChatMessageStatusIndicatorProps> = ({ status }) => {
  if (!status) return null;
  let label = '';
  switch (status) {
    case 'pending':
      label = DoubleTick;
      break;
    case 'sent':
      label = Sent;
      break;
    case 'delivered':
      label = Delivered;
      break;
    case 'read':
      label = Read;
      break;
    case 'failed':
      label = Failed;
      break;
    default:
      label = '';
  }
  return <span><img src={label} alt={status} className="inline w-4 h-4 align-text-bottom" /></span>;
};

export default ChatMessageStatusIndicator; 