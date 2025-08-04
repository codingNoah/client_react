import { useCallback, useMemo, useRef } from 'react';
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
  const senderId = user?.id;

  // Create stable chatId that doesn't change on every render
  const stableChatId = useMemo(() => {
    if(chatType === "one_to_one") {
      return concatIdsWithHash(user?.id || '', chatId);
    }
    return chatId;
  }, [chatId, chatType, user?.id]);

  const stateKey = useMemo(() => {
    const key = `${stableChatId}-${senderId}`;
    console.log('🔑 Generated stateKey:', key, { stableChatId, senderId });
    return key;
  }, [stableChatId, senderId]);

  // Use ref to store stable values for timeout callback
  const timeoutRef = useRef<{
    stateKey: string;
    stableChatId: string;
    senderId: string;
    chatType: string;
  }>({ 
    stateKey: stateKey || '', 
    stableChatId: stableChatId || '', 
    senderId: senderId || '', 
    chatType 
  });

  // Update ref when values change
  timeoutRef.current = { 
    stateKey: stateKey || '', 
    stableChatId: stableChatId || '', 
    senderId: senderId || '', 
    chatType 
  };
  
  // Get or create typing state for this chat/user combination
  const getTypingState = useCallback((): TypingState => {
    console.log('🔍 getTypingState called with stateKey:', stateKey);
    console.log('🔍 Current typingStates keys:', Array.from(typingStates.keys()));
    
    if (!typingStates.has(stateKey)) {
      console.log('🆕 Creating new typing state for key:', stateKey);
      typingStates.set(stateKey, { typing: false, timeout: null });
    } else {
      console.log('📋 Found existing typing state for key:', stateKey);
    }
    
    const state = typingStates.get(stateKey)!;
    console.log('🔍 Returning typing state:', state);
    return state;
  }, [stateKey]);

  const startTyping = useCallback(() => {
    if (!senderId || !stableChatId) return;

    const state = getTypingState();
    console.log('🔍 startTyping - initial state:', state);

    // Only send start_typing if not already typing
    if (!state.typing) {
      console.log('📤 Sending start_typing event');
      send({
        action: 'start_typing',
        payload: { chatId: stableChatId, senderId, chatType }
      });
      state.typing = true;
      console.log('✅ Set state.typing = true');
    } else {
      console.log('⏭️ Already typing, skipping start_typing event');
    }

    console.log('start_typing', { chatId: stableChatId, senderId, chatType });

    // Clear existing timeout
    if (state.timeout) {
      console.log('🔄 Clearing existing timeout');
      clearTimeout(state.timeout);
    }

    // Set new timeout to automatically stop typing after 2 seconds
    console.log('⏰ Setting new timeout, current state:', state);
    state.timeout = setTimeout(() => {
      const { stateKey: currentStateKey, stableChatId: currentChatId, senderId: currentSenderId, chatType: currentChatType } = timeoutRef.current;
      console.log('⏰ Timeout fired! Checking state for key:', currentStateKey);
      
      // Get the current state directly from the map to avoid closure issues
      const currentState = typingStates.get(currentStateKey);
      console.log('⏰ Current state from map:', currentState);
      
      if (currentState && currentState.typing) {
        console.log('📤 Sending stop_typing from timeout');
        send({
          action: 'stop_typing',
          payload: { chatId: currentChatId, senderId: currentSenderId, chatType: currentChatType }
        });
        currentState.typing = false;
        currentState.timeout = null;
        console.log('✅ Reset state after timeout');
      } else {
        console.log('⚠️ State.typing was false or state not found, not sending stop_typing');
      }
      console.log('after stop_typing', { chatId: currentChatId, senderId: currentSenderId, chatType: currentChatType });
    }, 500); // 500 milliseconds like in the test client

    console.log('🏁 startTyping complete, final state:', state);

  }, [senderId, stableChatId, chatType, send, getTypingState]);

  const stopTyping = useCallback(() => {
    
    if (!senderId || !stableChatId) return;

    console.log('🛑 stopTyping called', { chatId: stableChatId, senderId, chatType });

    const state = getTypingState();
    console.log('🔍 stopTyping - current state:', state);    

    // Clear timeout
    if (state.timeout) {
      console.log('🔄 Clearing timeout in stopTyping');
      clearTimeout(state.timeout);
      state.timeout = null;
    }

    console.log('🔍 stopTyping - after clearing timeout, state:', state);

    // Send stop_typing if currently typing
    if (state.typing) {
      console.log('📤 Sending stop_typing event');
      send({
        action: 'stop_typing',
        payload: { chatId: stableChatId, senderId, chatType }
      });
      state.typing = false;
      console.log('✅ Set state.typing = false');
    } else {
      console.log('⚠️ State.typing was false, not sending stop_typing event');
    }

    console.log('🏁 stopTyping complete, final state:', state);
  }, [senderId, stableChatId, chatType, send, getTypingState]);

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
      state.typing = false;
    }
  }, [stateKey]);

  return {
    startTyping,
    stopTyping,
    handleInputChange,
    handleInputBlur,
    handleEnterPress,
    cleanup,
    // Debug function to test timeout manually
    testTimeout: () => {
      console.log('🧪 Manual timeout test triggered');
      const { stateKey: currentStateKey, stableChatId: currentChatId, senderId: currentSenderId, chatType: currentChatType } = timeoutRef.current;
      const currentState = typingStates.get(currentStateKey);
      console.log('🧪 Current state in test:', currentState);
      if (currentState && currentState.typing) {
        console.log('🧪 Sending stop_typing from manual test');
        send({
          action: 'stop_typing',
          payload: { chatId: currentChatId, senderId: currentSenderId, chatType: currentChatType }
        });
        currentState.typing = false;
        currentState.timeout = null;
      }
    }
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