import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { ChatSummaryListItem } from "@/modules/messaging/types/chatSummary";
import type { RawGroupMessage, RawOneToOneMessage } from '@/lib/messageTransformer';
import type { RootState } from "@/redux/store";

interface ChatSummaryResponse {
  result: ChatSummaryListItem[];
  lastEvaluatedKey?: Record<string, any>;
}

export interface PaginatedMessages {
  messages: (RawGroupMessage | RawOneToOneMessage)[]; // <-- Use a union type
  lastEvaluatedKey?: {
    chatId: string;
    messageId: string;
  };
}

export const messagingApi = createApi({
  reducerPath: 'messagingApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://message-service-dispo.onrender.com',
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
    getChatSummaries: builder.query<ChatSummaryResponse, { cursor?: Record<string, any>} | {sender: string} | void>({
      query: (arg) => {
        // Handle sender parameter
        if (!arg || !('sender' in arg)) {
          throw new Error('Sender ID is required');
        }
        
        let url = `/chat/all-data/${arg.sender}?limit=15`;

        // Handle cursor if present
        if ('cursor' in arg && arg.cursor) {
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
    }),

    getOneToOneChats: builder.query<
      PaginatedMessages, 
      {
        senderId: string;
        recipientId: string;
        limit?: number;
        chatId?: string;
        messageId?: string;
      }
    >({
      query: ({ senderId, recipientId, limit = 20, chatId, messageId }) => {
        const params: Record<string, any> = { limit };
        if (chatId) params.chatId = chatId;
        if (messageId) params.messageId = messageId;
        return {
          url: `/chat/${senderId}/${recipientId}`,
          params,
        };
      },
      providesTags: (result, error, { recipientId }) => [
        { type: "Messages", id: recipientId },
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
} = messagingApi;

