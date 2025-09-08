import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { Notification } from "@/modules/notifications/types/notification";

interface NotificationState {
    // Data State
    notifications: Notification[];
    unreadCount: number;
    selectedNotification: Notification | null;

    // Mobile State
    activeMobileNotification: Notification | null;
    minimizedNotifications: Notification[];
}

const initialState: NotificationState = {
    notifications: [
        {
            id: "1",
            title: "Address Request",
            description: "submitted a request regarding the address at 123 Peachtree Street NE, Atlanta, GA",
            senderName: "James Ruskin",
            avatar: undefined,
            timestamp: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
            isRead: false,
            type: "messaging",
            category: "address_requests",
            actionText: "Accept",
            secondaryAction: "Decline",
            actionUrl: "/messages",
            priority: "medium",
            metadata: {}
        },
        {
            id: "2",
            title: "Property Offer",
            description: "made an offer for 123 Peachtree Street NE, Atlanta, GA 30303",
            senderName: "Joan Smith",
            avatar: undefined,
            timestamp: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
            isRead: false,
            type: "properties",
            category: "offers",
            actionText: "Accept",
            secondaryAction: "Decline",
            actionUrl: "/properties",
            priority: "high",
            metadata: {}
        },
        {
            id: "3",
            title: "Property Shared",
            description: "The property at 123 Peachtree Street NE, Atlanta, GA 30303, was shared 3 times",
            senderName: "System",
            avatar: undefined,
            timestamp: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
            isRead: true,
            type: "properties",
            category: "shares",
            actionText: "View Property",
            secondaryAction: "Dismiss",
            actionUrl: "/properties",
            priority: "low",
            metadata: {}
        },
        {
            id: "4",
            title: "Connection Request",
            description: "wants to connect with you. Respond?",
            senderName: "Joan Smith",
            avatar: undefined,
            timestamp: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
            isRead: true,
            type: "networking",
            category: "connection_requests",
            actionText: "Accept",
            secondaryAction: "Decline",
            actionUrl: "/network",
            priority: "medium",
            metadata: {}
        },
        {
            id: "5",
            title: "Address Request",
            description: "submitted a request regarding the address at 123 Peachtree Street NE, Atlanta, GA",
            senderName: "James Ruskin",
            avatar: undefined,
            timestamp: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
            isRead: true,
            type: "messaging",
            category: "address_requests",
            actionText: "Accept",
            secondaryAction: "Decline",
            actionUrl: "/messages",
            priority: "medium",
            metadata: {}
        }
    ],
    unreadCount: 2,
    selectedNotification: null,
    activeMobileNotification: null,
    minimizedNotifications: [],
};

const notificationSlice = createSlice({
    name: "notifications",
    initialState,
    reducers: {
        setNotifications(state, action: PayloadAction<Notification[]>) {
            state.notifications = action.payload;
            state.unreadCount = action.payload.filter(n => !n.isRead).length;
        },
        markAsRead(state, action: PayloadAction<string>) {
            const notification = state.notifications.find(n => n.id === action.payload);
            if (notification) {
                notification.isRead = true;
                state.unreadCount = Math.max(0, state.unreadCount - 1);
            }
        },
        markAllAsRead(state) {
            state.notifications.forEach(n => n.isRead = true);
            state.unreadCount = 0;
        },
        dismissNotification(state, action: PayloadAction<string>) {
            state.notifications = state.notifications.filter(n => n.id !== action.payload);
            // Recalculate unread count
            state.unreadCount = state.notifications.filter(n => !n.isRead).length;
        },
        addNotification(state, action: PayloadAction<Notification>) {
            state.notifications.unshift(action.payload);
            if (!action.payload.isRead) {
                state.unreadCount += 1;
            }
        },
        setSelectedNotification(state, action: PayloadAction<Notification | null>) {
            state.selectedNotification = action.payload;
        },
        // Mobile-specific actions
        openMobileNotification(state, action: PayloadAction<Notification>) {
            state.activeMobileNotification = action.payload;
        },
        closeMobileNotification(state) {
            state.activeMobileNotification = null;
        },
        minimizeNotification(state, action: PayloadAction<Notification>) {
            if (!state.minimizedNotifications.find(n => n.id === action.payload.id)) {
                state.minimizedNotifications.push(action.payload);
            }
        },
        restoreNotification(state, action: PayloadAction<string>) {
            state.minimizedNotifications = state.minimizedNotifications.filter(n => n.id !== action.payload);
        },
    },
});

export const {
    setNotifications,
    markAsRead,
    markAllAsRead,
    dismissNotification,
    addNotification,
    setSelectedNotification,
    openMobileNotification,
    closeMobileNotification,
    minimizeNotification,
    restoreNotification,
} = notificationSlice.actions;

export default notificationSlice.reducer;
