import { useCallback } from 'react';
import { useSocket } from '@/context/WebSocketProvider';
import { useAppSelector } from '@/redux/hook';
import { selectCurrentUser } from '@/redux/api/auth/userSlice';
import { concatIdsWithHash } from '@/lib/utils';

interface TypingState {
  typing: boolean;
  timeout: NodeJS.Timeout | null;
}

// Global typing state to persist across hook re-renders
const typingStates = new Map<string, TypingState>();

export const useTypingIndicator = (chatId: string, chatType: 'one_to_one' | 'group') => {
  const { send } = useSocket();
  const user = useAppSelector(selectCurrentUser);
  if(chatType == "one_to_one") {
    chatId = concatIdsWithHash(user?.id || '', chatId)
  }
  const senderId = user?.id;

  const stateKey = `${chatId}-${senderId}`;
  
  // Get or create typing state for this chat/user combination
  const getTypingState = useCallback((): TypingState => {
    if (!typingStates.has(stateKey)) {
      typingStates.set(stateKey, { typing: false, timeout: null });
    }
    return typingStates.get(stateKey)!;
  }, [stateKey]);

  const startTyping = useCallback(() => {
    if (!senderId || !chatId) return;

    const state = getTypingState();

    // Only send start_typing if not already typing
    if (!state.typing) {
      send({
        action: 'start_typing',
        payload: { chatId, senderId, chatType }
      });
      state.typing = true;
    }

    console.log('start_typing', { chatId, senderId, chatType });

    // Clear existing timeout
    if (state.timeout) {
      clearTimeout(state.timeout);
    }

    // Set new timeout to automatically stop typing after 2 seconds
    console.log('start of setTimeout', state);
    state.timeout = setTimeout(() => {
      if (state.typing) {
        console.log('start of inside timeout', { chatId, senderId, chatType });
        send({
          action: 'stop_typing',
          payload: { chatId, senderId, chatType }
        });
        state.typing = false;
        state.timeout = null;
      }
      console.log('after stop_typing', { chatId, senderId, chatType });
    }, 500); // 500 milliseconds like in the test client

    

  }, [senderId, chatId, chatType, send, getTypingState]);

  const stopTyping = useCallback(() => {
    
    if (!senderId || !chatId) return;

    console.log('start of functionstopTyping', { chatId, senderId, chatType });

    const state = getTypingState();

    console.log('after getTypingState', state);    

    // Clear timeout
    if (state.timeout) {
      clearTimeout(state.timeout);
      state.timeout = null;
    }

    console.log('after clearTimeout', state);

    // Send stop_typing if currently typing
    if (state.typing) {
      send({
        action: 'stop_typing',
        payload: { chatId, senderId, chatType }
      });
      console.log('after send stop_typing', { chatId, senderId, chatType });
      state.typing = false;
    }

    console.log('after if', { chatId, senderId, chatType });
  }, [senderId, chatId, chatType, send, getTypingState]);

  const handleInputChange = useCallback(() => {
    startTyping();
  }, [startTyping]);

  const handleInputBlur = useCallback(() => {
    stopTyping();
  }, [stopTyping]);

  const handleEnterPress = useCallback(() => {
    stopTyping();
  }, [stopTyping]);

  // Cleanup function to clear timeouts
  const cleanup = useCallback(() => {
    const state = typingStates.get(stateKey);
    if (state?.timeout) {
      clearTimeout(state.timeout);
      state.timeout = null;
    //   state.typing = false;
    }
  }, [stateKey]);

  return {
    startTyping,
    stopTyping,
    handleInputChange,
    handleInputBlur,
    handleEnterPress,
    cleanup
  };
};

// Utility to get typing users for a specific chat
export const useTypingUsers = (chatId: string) => {
  const typingState = useAppSelector(state => state.messaging.typing[chatId]);
  const currentUser = useAppSelector(selectCurrentUser);
  
  // Return typing info only if it's not the current user
  if (typingState && typingState.senderId !== currentUser?.id) {
    return typingState;
  }
  
  return null;
};