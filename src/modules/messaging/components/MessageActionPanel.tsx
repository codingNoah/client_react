import React from 'react';
import { X, CornerUpLeft, Edit3 } from 'lucide-react';
import { useAppSelector } from '@/redux/hook';
import type { RootState } from '@/redux/store';
import { clearReplyToMessage, clearEditingMessage } from '@/redux/api/messaging/messagingSlice';
import { useAppDispatch } from '@/redux/hook';

interface MessageActionPanelProps {
  threadId: string | number;
}

const MessageActionPanel: React.FC<MessageActionPanelProps> = ({ threadId }) => {
  const dispatch = useAppDispatch();
  
  const replyToMessage = useAppSelector((state: RootState) => 
    state.messaging.replyToMessage[String(threadId)]
  );
  
  const editingMessage = useAppSelector((state: RootState) => 
    state.messaging.editingMessage[String(threadId)]
  );

  if (!replyToMessage && !editingMessage) {
    return null;
  }

  const handleClearAction = () => {
    if (replyToMessage) {
      dispatch(clearReplyToMessage({ threadId }));
    }
    if (editingMessage) {
      dispatch(clearEditingMessage({ threadId }));
    }
  };

  return (
    <div className="bg-accent/20 border-b border-border p-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {replyToMessage ? (
            <>
              <CornerUpLeft className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-600">Replying to message</span>
            </>
          ) : (
            <>
              <Edit3 className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium text-green-600">Edit Message</span>
            </>
          )}
        </div>
        <button
          onClick={handleClearAction}
          className="p-1 rounded-full hover:bg-accent transition-colors"
          aria-label="Cancel action"
        >
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
      
             <div className="mt-2 p-2 bg-background rounded border">
         <p className="text-sm text-muted-foreground">
           {replyToMessage ? replyToMessage.content : editingMessage?.originalContent}
         </p>
         {editingMessage && (
           <p className="text-xs text-muted-foreground mt-1">
             Press Enter to save, or click X to cancel
           </p>
         )}
       </div>
    </div>
  );
};

export default MessageActionPanel; 