import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { ChatSummaryListItem } from "@/modules/messaging/types/chatSummary";
import type { RawGroupMessage, RawOneToOneMessage } from '@/lib/messageTransformer'; // <-- Import the raw types

const TEST_JWT = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6IjE3OGVjZDI5LTdjOTQtNGVjOC1iYzU3LTIwMmZiODA1OWNkZiJ9.wkmRF9QEDuomTlGaGDYzP5orYLav0O7V4rQaobP316E";
const TEST_USER_ID = "178ecd29-7c94-4ec8-bc57-202fb8059cdf";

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
    prepareHeaders: (headers) => {
      headers.set('Authorization', `Bearer ${TEST_JWT}`);
      return headers;
    },
  }),
  tagTypes: ['Threads', 'Messages'],

  endpoints: (builder) => ({
    getChatSummaries: builder.query<ChatSummaryResponse, { cursor?: Record<string, any> } | void>({
      query: (arg) => {
        const base = `/chat/all-data/${TEST_USER_ID}?limit=15`;
        if (arg && arg.cursor) {
          const params = Object.entries(arg.cursor)
            .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
            .join('&');
          return `${base}&${params}`;
        }
        return base;
      },
      providesTags: ['Threads'],
    }),

    // --- Modify the getOneToOneChats endpoint ---
    getOneToOneChats: builder.query<
      PaginatedMessages, // Use the new return type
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
        // Only add pagination params if they exist
        if (chatId) params.chatId = chatId;
        if (messageId) params.messageId = messageId;
        senderId = TEST_USER_ID;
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
   

    sendOneToOneMessage: builder.mutation<any, { recipient: string; message: string }>({
      query: ({ recipient, message }) => ({
        url: '/chat',
        method: 'POST',
        body: {
          sender: TEST_USER_ID,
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

