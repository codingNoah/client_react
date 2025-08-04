import React from 'react';
import { useTypingUsers } from '@/hooks/useTypingIndicator';

interface TypingIndicatorProps {
  chatId: string;
  className?: string;
}

const TypingIndicator: React.FC<TypingIndicatorProps> = ({ chatId, className = '' }) => {
  const typingUser = useTypingUsers(chatId);

  if (!typingUser) {
    return null;
  }

  return (
    <div className={`flex items-center space-x-2 text-sm text-muted-foreground italic ${className}`}>
      <div className="flex space-x-1">
        <div className="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]"></div>
        <div className="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]"></div>
        <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
      </div>
      <span>typing...</span>
    </div>
  );
};

export default TypingIndicator;