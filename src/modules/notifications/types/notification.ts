export interface Notification {
    id: string;
    title: string;
    description: string;
    senderName: string;
    avatar?: string;
    timestamp: string; // ISO string format
    isRead: boolean;
    type: "messaging" | "networking" | "properties" | "profile";
    category: string;
    actionText?: string;
    secondaryAction?: string;
    actionUrl?: string;
    priority: "low" | "medium" | "high";
    metadata?: Record<string, any>;
}

export interface NotificationSettings {
    email: boolean;
    sms: boolean;
    push: boolean;
    inApp: boolean;
}

export interface NotificationPreferences {
    messaging: NotificationSettings;
    networking: NotificationSettings;
    properties: NotificationSettings;
    profile: NotificationSettings;
}
