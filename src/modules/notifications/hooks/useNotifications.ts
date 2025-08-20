import { useAppSelector, useAppDispatch } from "@/redux/hook";
import {
    setNotifications,
    markAsRead,
    dismissNotification
} from "@/redux/api/notifications/notificationSlice";
import type { Notification } from "../types/notification";

export const useNotifications = () => {
    const dispatch = useAppDispatch();
    const notifications = useAppSelector((state) => state.notifications.notifications);
    const unreadCount = useAppSelector((state) => state.notifications.unreadCount);

    const handleMarkAsRead = (notificationId: string) => {
        dispatch(markAsRead(notificationId));
    };

    const handleDismiss = (notificationId: string) => {
        dispatch(dismissNotification(notificationId));
    };

    return {
        notifications,
        unreadCount,
        markAsRead: handleMarkAsRead,
        dismiss: handleDismiss,
    };
};
