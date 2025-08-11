import React from 'react';
import { X} from 'lucide-react';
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
    <div className="flex justify-between items-center   bg-card border-t p-4">
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          {replyToMessage ? (
            <>
              <span className="text-sm font-medium text-foreground">Replying to message</span>
            </>
          ) : (
            <>
              <span className="text-sm font-medium text-foreground">Edit Message</span>
            </>
          )}
        </div>
        <div className="mt-1">
          <p className="text-sm break-words break-all text-muted-foreground">
            {replyToMessage ? replyToMessage.content : editingMessage?.originalContent}
          </p>
        </div>
      </div>
      <button
          onClick={handleClearAction}
          className="p-1 rounded-full hover:bg-accent transition-colors"
          aria-label="Cancel action"
        >
          <X className="w-4 h-4 text-muted-foreground" />
      </button>
    </div>
  );
};

export default MessageActionPanel; 