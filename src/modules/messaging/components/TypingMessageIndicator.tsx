import React from 'react';
import { useTypingUsers } from '@/hooks/useTypingIndicator';

interface TypingMessageIndicatorProps {
  chatId: string;
  className?: string;
}

const TypingMessageIndicator: React.FC<TypingMessageIndicatorProps> = ({ 
  chatId, 
  className = '' 
}) => {
  const typingUser = useTypingUsers(chatId);

  console.log('typingUser', typingUser);
  console.log('chatId', chatId);

  if (!typingUser) {
    return null;
  }

  return (
    <div className={`flex items-start gap-2 p-3 ${className}`}>
      {/* Avatar placeholder for typing user */}
      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium">
        <span>👤</span>
      </div>
      
      {/* Typing message bubble */}
      <div className="flex-1 max-w-[70%]">
        <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3">
          <div className="flex items-center space-x-2">
            {/* Animated typing dots */}
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.3s]"></div>
              <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.15s]"></div>
              <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
            </div>
            <span className="text-sm text-muted-foreground italic">typing...</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TypingMessageIndicator;