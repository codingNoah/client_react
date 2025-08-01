import { useAppSelector, useAppDispatch } from "@/redux/hook";
import { useGetChatSummariesQuery, messagingApi } from "@/redux/api/messaging/messagingApi";
import { useCallback, useState, useEffect, useMemo, useRef } from "react";
import type { ChatSummaryListItem } from "@/modules/messaging/types/chatSummary";

export const useChatSummaries = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const [additionalPages, setAdditionalPages] = useState<ChatSummaryListItem[]>([]);
  const [currentCursor, setCurrentCursor] = useState<Record<string, any> | undefined>();
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  
  // Use ref to track the last cursor to avoid infinite loops
  const lastCursorRef = useRef<Record<string, any> | undefined>(undefined);

  // Initial query (first page) - this will use RTK Query cache
  const { data: initialData, isLoading: initialLoading, isError, refetch } = useGetChatSummariesQuery(
    { sender: user?.id || '' },
    {
      skip: !user?.id,
    }
  );

  // Combine initial data with additional pages
  const allChatSummaries = useMemo(() => {
    const initialResults = initialData?.result || [];
    return [...initialResults, ...additionalPages];
  }, [initialData?.result, additionalPages]);

  // Update cursor when initial data changes (but avoid infinite loops)
  useEffect(() => {
    const newCursor = initialData?.lastEvaluatedKey;
    if (JSON.stringify(newCursor) !== JSON.stringify(lastCursorRef.current)) {
      lastCursorRef.current = newCursor;
      setCurrentCursor(newCursor);
    }
  }, [initialData?.lastEvaluatedKey]);

  // When user changes, reset everything
  useEffect(() => {
    setAdditionalPages([]);
    setCurrentCursor(undefined);
    setIsLoadingMore(false);
    lastCursorRef.current = undefined;
    loadingRef.current = false;
  }, [user?.id]);

  // Use ref to prevent double-loading
  const loadingRef = useRef(false);

  // Load more chat summaries (pagination)
  const loadMoreChatSummaries = useCallback(async () => {
    if (!currentCursor || !user?.id || initialLoading || isLoadingMore || loadingRef.current) return;

    loadingRef.current = true;
    setIsLoadingMore(true);
    
    try {
      // Trigger a new query with cursor for next page
      const result = await dispatch(
        messagingApi.endpoints.getChatSummaries.initiate({
          sender: user.id,
          cursor: currentCursor,
        })
      ).unwrap();

      if (result?.result) {
        // Append new results to additional pages (avoiding duplicates)
        setAdditionalPages(prev => {
          const existingIds = new Set([
            ...(initialData?.result || []).map(item => 'partner' in item ? item.partner : item.groupId),
            ...prev.map(item => 'partner' in item ? item.partner : item.groupId)
          ]);
          const newItems = result.result.filter(item => 
            !existingIds.has('partner' in item ? item.partner : item.groupId)
          );
          return [...prev, ...newItems];
        });
        
        // Update cursor for next pagination
        setCurrentCursor(result.lastEvaluatedKey);
      }
    } catch (error) {
      console.error('Failed to load more chat summaries:', error);
    } finally {
      setIsLoadingMore(false);
      loadingRef.current = false;
    }
  }, [currentCursor, user?.id, initialLoading, isLoadingMore, dispatch, initialData?.result]);

  // Reset pagination when user changes or refetch is called
  const handleRefetch = useCallback(() => {
    setAdditionalPages([]);
    setCurrentCursor(undefined);
    setIsLoadingMore(false);
    loadingRef.current = false;
    lastCursorRef.current = undefined;
    refetch();
  }, [refetch]);

  return {
    chatSummaries: allChatSummaries,
    isLoading: initialLoading,
    isLoadingMore,
    isError,
    hasMore: !!currentCursor,
    loadMoreChatSummaries,
    refetch: handleRefetch,
  };
};
