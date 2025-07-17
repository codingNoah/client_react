import React from 'react';
import type { ChatMessageStatus } from '../types/chatMessage';

interface ChatMessageStatusIndicatorProps {
  status?: ChatMessageStatus;
}

const ChatMessageStatusIndicator: React.FC<ChatMessageStatusIndicatorProps> = ({ status }) => {
  if (!status) return null;
  let label = '';
  switch (status) {
    case 'pending':
      label = '⏳';
      break;
    case 'sent':
      label = '✓';
      break;
    case 'delivered':
      label = '✓✓';
      break;
    case 'read':
      label = '👁️';
      break;
    case 'failed':
      label = '❌';
      break;
    default:
      label = '';
  }
  return <span className="ml-2 text-xs">{label}</span>;
};

export default ChatMessageStatusIndicator; 