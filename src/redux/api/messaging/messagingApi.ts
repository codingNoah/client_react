import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { ChatSummaryListItem } from "@/modules/messaging/types/chatSummary";
import type { RawGroupMessage, RawOneToOneMessage } from '@/lib/messageTransformer';
import type { RootState } from "@/redux/store";

interface ChatSummaryResponse {
  result: ChatSummaryListItem[];
  lastEvaluatedKey?: Record<string, any>;
}

export interface CursorPagination {
  hasMoreOlder: boolean;
  hasMoreNewer: boolean;
  olderMessagesCursor: string | null;
  newerMessagesCursor: string | null;
}

export interface CursorPaginatedMessages {
  messages: (RawGroupMessage | RawOneToOneMessage)[];
  pagination: CursorPagination;
}

export const messagingApi = createApi({
  reducerPath: 'messagingApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://localhost:3000',
    prepareHeaders: (headers, {getState}) => {
      const token = (getState() as RootState).auth.token?.idToken;
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Threads', 'Messages'],

  endpoints: (builder) => ({
    getChatSummaries: builder.query<ChatSummaryResponse, { sender: string; cursor?: Record<string, any> }>({
      query: (arg) => {
        let url = `/chat/all-data/${arg.sender}?limit=15`;

        // Handle cursor if present for pagination
        if (arg.cursor) {
          const params = Object.entries(arg.cursor as Record<string, unknown>)
            .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
            .join('&');
          if (params) {
            url += `&${params}`;
          }
        }

        return url;
      },
      providesTags: ['Threads'],
      // Keep previous data while loading next page
      keepUnusedDataFor: 60, // Keep for 60 seconds
    }),

    getOneToOneChats: builder.query<
      CursorPaginatedMessages,
      {
        senderId: string;
        recipientId: string;
        limit?: number;
        direction?: 'before' | 'after';
        cursorMessageId?: string;
        anchorTimestamp?: number;
      }
    >({
      query: ({ senderId, recipientId, limit = 30, direction, cursorMessageId, anchorTimestamp }) => {
        const params: Record<string, any> = { limit };
        if (direction) params.direction = direction;
        if (cursorMessageId) params.cursorMessageId = cursorMessageId;
        if (anchorTimestamp) params.anchorTimestamp = anchorTimestamp;
        return {
          url: `/chat/${senderId}/${recipientId}`,
          params,
        };
      },
      providesTags: (result, error, { recipientId }) => [
        { type: 'Messages', id: recipientId },
      ],
    }),

    getGroupMessages: builder.query<{ messages: any[] }, { groupId: string }>({
      query: ({ groupId }) => ({
        url: `/group/message/${encodeURIComponent(groupId)}`,
        method: 'GET',
      }),
      providesTags: ['Messages'],
    }),

    sendOneToOneMessage: builder.mutation<any, { sender: string; recipient: string; message: string }>({
      query: ({sender, recipient, message }) => ({
        url: '/chat',
        method: 'POST',
        body: {
          sender,
          recipient,
          message,
        },
      }),
      invalidatesTags: ['Messages'],
    }),

    createGroup: builder.mutation<any, { name: string; propertyId: string; initialMembers: string[] }>({
      query: (body) => ({
        url: '/group',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Threads'],
    }),

    sendGroupMessage: builder.mutation<any, { groupId: string; content: string }>({
      query: (body) => ({
        url: '/group/message',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Messages'],
    }),

    // Message Operations
    deleteMessage: builder.mutation<any, { 
      messageId: string; 
      chatId: string;
      senderId: string;
      chatType: 'one_to_one' | 'group';
      deleteForEveryone?: boolean;
    }>({
      query: ({ chatId, senderId, messageId, chatType, deleteForEveryone = false }) => ({
        url: chatType === 'one_to_one' ? `/chat/delete/${encodeURIComponent(messageId)}/${encodeURIComponent(chatId)}` : `/group/message/delete/${encodeURIComponent(chatId)}`,
        method: 'DELETE',
        body: {
          deleteForEveryone,
          sender: senderId,
        },
      }),
      // Optimistic update
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (error) {
          // Revert optimistic update on error
          console.error('Delete message failed:', error);
        }
      },
      invalidatesTags: ['Messages'],
    }),

    editMessage: builder.mutation<any, { 
      messageId: string; 
      newContent: string;
      chatType: 'one_to_one' | 'group';
      chatId: string;
    }>({
      query: ({ messageId, newContent, chatType, chatId }) => ({
        url: chatType === 'one_to_one' ? `/chat/edit/${encodeURIComponent(messageId)}/${encodeURIComponent(chatId)}` : `/group/message/edit/${encodeURIComponent(chatId)}/${encodeURIComponent(messageId)}`,
        method: 'PUT',
        body: {
          newMessage: newContent
        },
      }),
      // Optimistic update
      async onQueryStarted({ messageId, newContent, chatType, chatId }, { dispatch, queryFulfilled, getState }) {
        try {

          const userId = (getState() as RootState).auth.user?.id;
          if (userId) {
            dispatch(
              messagingApi.util.updateQueryData(
                'getChatSummaries',
                { sender: userId },
                (draft) => {
                  if (draft.result) {
                    const summaryIndex = draft.result.findIndex(item =>
                      chatType === 'one_to_one'
                        ? ('partner' in item ? item.partner === (chatId.includes('#') ? chatId.replace(`${userId}#`, '').replace(`#${userId}`, '') : chatId) : false)
                        : ('groupId' in item ? item.groupId === chatId : false)
                    );
                    if (summaryIndex !== -1) {
                      const summary = draft.result[summaryIndex];
                      if(summary.lastMessageId === messageId) {
                        summary.lastMessage = newContent;
                        summary.lastMessageTimestamp = Date.now();
                      }

                    }
                  }
                }
              )
            );
          }
        } catch (error) {
          // Revert optimistic update on error
          console.error('Edit message failed:', error);
        }
      },
      invalidatesTags: ['Messages'],
    }),

    replyToMessage: builder.mutation<any, { 
      parentMessageId: string; 
      content: string;
      chatType: 'one_to_one' | 'group';
      senderId: string;
      recipientId?: string;
      groupId?: string;
    }>({
      query: ({ parentMessageId, content, chatType, senderId, recipientId, groupId }) => ({
        url: chatType === 'one_to_one' ? `/chat/reply/${encodeURIComponent(parentMessageId)}` : `/group/message/reply/`,
        method: 'POST',
        body: {
          sender: senderId,
          recipient: recipientId,
          message: content,
        },
      }),
      // Optimistic update
      async onQueryStarted({ parentMessageId, content, chatType, senderId, recipientId, groupId }, { dispatch, queryFulfilled }) {
        try {
          const result = await queryFulfilled;
          // Update chat summaries with new reply
          if (result.data?.messageId) {
            dispatch(
              messagingApi.util.updateQueryData(
                'getChatSummaries',
                { sender: senderId },
                (draft) => {
                  if (draft.result) {
                    const summaryIndex = draft.result.findIndex(item => 
                      chatType === 'one_to_one' 
                        ? ('partner' in item ? item.partner === recipientId : false)
                        : ('groupId' in item ? item.groupId === groupId : false)
                    );
                    
                    if (summaryIndex !== -1) {
                      const summary = draft.result[summaryIndex];
                      summary.lastMessage = content;
                      summary.lastMessageTimestamp = Date.now();
                      
                      // Move to top (most recent)
                      const updatedSummary = draft.result.splice(summaryIndex, 1)[0];
                      draft.result.unshift(updatedSummary);
                    }
                  }
                }
              )
            );
          }
        } catch (error) {
          console.error('Reply to message failed:', error);
        }
      },
      invalidatesTags: ['Messages'],
    }),

    // Get message by ID for reply previews
    getMessageById: builder.query<any, { chatId: string; messageId: string; chatType: 'one_to_one' | 'group' }>({
      query: ({ chatId, messageId, chatType }) => ({
        url: chatType === 'one_to_one' ? `/chat/message/${encodeURIComponent(chatId)}/${encodeURIComponent(messageId)}` : `/group/message/${encodeURIComponent(chatId)}/${encodeURIComponent(messageId)}`,
        method: 'GET',
      }),
      providesTags: (result, error, { messageId }) => [{ type: 'Messages', id: messageId }],
    }),
  }),
});

export const {
  useGetChatSummariesQuery,
  useGetOneToOneChatsQuery,
  useLazyGetGroupMessagesQuery,
  useSendOneToOneMessageMutation,
  useCreateGroupMutation,
  useSendGroupMessageMutation,
  useLazyGetOneToOneChatsQuery,
  useDeleteMessageMutation,
  useEditMessageMutation,
  useReplyToMessageMutation,
  useGetMessageByIdQuery,
} = messagingApi;

