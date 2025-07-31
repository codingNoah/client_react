import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { useGetChatSummariesQuery } from "@/redux/api/messaging/messagingApi";
import {
  setChatSummariesLoading,
  setChatSummariesError,
  setChatSummaries,
  appendChatSummaries,
  updateChatSummary,
  clearChatSummaries,
} from "@/redux/api/messaging/messagingSlice";
import { useCallback, useEffect } from "react";

export const useChatSummaries = () => {
  const dispatch = useAppDispatch();
  const chatSummaries = useAppSelector((state) => state.messaging.chatSummaries);
  const user = useAppSelector((state) => state.auth.user);

  const { data, isLoading, isError, refetch } = useGetChatSummariesQuery(
    { sender: user?.id || '' },
    {
      skip: !user?.id,
    }
  );

  // Sync RTK Query data with Redux state
  useEffect(() => {
    if (data?.result) {
      dispatch(setChatSummaries({
        items: data.result,
        hasMore: !!data.lastEvaluatedKey,
        lastCursor: data.lastEvaluatedKey,
      }));
    }
  }, [data, dispatch]);

  // Update loading and error states
  useEffect(() => {
    dispatch(setChatSummariesLoading(isLoading));
    dispatch(setChatSummariesError(isError));
  }, [isLoading, isError, dispatch]);

  // Load more chat summaries (for pagination)
  const loadMoreChatSummaries = useCallback(() => {
    if (!user?.id || !chatSummaries.hasMore || chatSummaries.isLoading) return;

    // Use the last cursor to fetch more data
    const cursor = chatSummaries.lastCursor;
    // This would need to be implemented in the API query
    // For now, we'll just refetch
    refetch();
  }, [dispatch, user?.id, chatSummaries.hasMore, chatSummaries.isLoading, chatSummaries.lastCursor, refetch]);

  // Update a specific chat summary (e.g., when a new message arrives)
  const updateSummary = useCallback((threadId: string, lastMessage: string, lastMessageTimestamp: number, unreadCount?: number) => {
    dispatch(updateChatSummary({
      threadId,
      lastMessage,
      lastMessageTimestamp,
      unreadCount,
    }));
  }, [dispatch]);

  // Clear all chat summaries
  const clearSummaries = useCallback(() => {
    dispatch(clearChatSummaries());
  }, [dispatch]);

  return {
    chatSummaries: chatSummaries.items,
    isLoading: chatSummaries.isLoading || isLoading,
    isError: chatSummaries.isError || isError,
    hasMore: chatSummaries.hasMore,
    loadMoreChatSummaries,
    updateSummary,
    clearSummaries,
    refetch,
  };
};
