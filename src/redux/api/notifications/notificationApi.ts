import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Notification } from "@/modules/notifications/types/notification";
import type { RootState } from "@/redux/store";

interface NotificationsResponse {
    data: Notification[];
    total: number;
    unreadCount: number;
}

interface MarkAsReadResponse {
    success: boolean;
    message: string;
}

export const notificationApi = createApi({
    reducerPath: 'notificationApi',
    baseQuery: fetchBaseQuery({
        baseUrl: '', 
        prepareHeaders: (headers, { getState }) => {
            const token = (getState() as RootState).auth.token?.idToken;
            if (token) {
                headers.set('Authorization', `Bearer ${token}`);
            }
            return headers;
        },
    }),
    tagTypes: ['Notifications'],

    endpoints: (builder) => ({
        getNotifications: builder.query<NotificationsResponse, {
            page?: number;
            limit?: number;
            type?: string;
            unreadOnly?: boolean;
        }>({
            query: (params) => {
                const searchParams = new URLSearchParams();
                if (params.page) searchParams.append('page', params.page.toString());
                if (params.limit) searchParams.append('limit', params.limit.toString());
                if (params.type) searchParams.append('type', params.type);
                if (params.unreadOnly) searchParams.append('unreadOnly', 'true');

                return {
                    url: `/notifications?${searchParams.toString()}`,
                    method: 'GET',
                };
            },
            providesTags: ['Notifications'],
        }),

        markAsRead: builder.mutation<MarkAsReadResponse, { notificationId: string }>({
            query: ({ notificationId }) => ({
                url: `/notifications/${notificationId}/read`,
                method: 'PATCH',
            }),
            invalidatesTags: ['Notifications'],
        }),

        markAllAsRead: builder.mutation<MarkAsReadResponse, void>({
            query: () => ({
                url: '/notifications/read-all',
                method: 'PATCH',
            }),
            invalidatesTags: ['Notifications'],
        }),

        dismissNotification: builder.mutation<MarkAsReadResponse, { notificationId: string }>({
            query: ({ notificationId }) => ({
                url: `/notifications/${notificationId}/dismiss`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Notifications'],
        }),

        getNotificationSettings: builder.query<any, void>({
            query: () => '/notifications/settings',
            providesTags: ['Notifications'],
        }),

        updateNotificationSettings: builder.mutation<any, any>({
            query: (settings) => ({
                url: '/notifications/settings',
                method: 'PUT',
                body: settings,
            }),
            invalidatesTags: ['Notifications'],
        }),
    }),
});

export const {
    useGetNotificationsQuery,
    useMarkAsReadMutation,
    useMarkAllAsReadMutation,
    useDismissNotificationMutation,
    useGetNotificationSettingsQuery,
    useUpdateNotificationSettingsMutation,
} = notificationApi;


