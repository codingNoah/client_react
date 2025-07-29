import { z } from "zod";

// Reusable notification type schema
const channel_settings_schema = z.object({
  email: z.string(),
  sms: z.string(),
});

// Profile Notifications Section
const profileSection = z.object({
  profile_updates: channel_settings_schema,
  login_alerts: channel_settings_schema,
  badge_unlocks: channel_settings_schema,
  ranking_milestones: channel_settings_schema,
  new_features_alert: channel_settings_schema,
  profile_view: channel_settings_schema,
  share_profile: channel_settings_schema,
});

// Networking Notifications Section
const networkingSection = z.object({
  connection_requests: channel_settings_schema,
  jv_partner_updates: channel_settings_schema,
  team_activity: channel_settings_schema,
  connection_accepted: channel_settings_schema,
});

// Messaging Notifications Section
const messagingSection = z.object({
  general_thread_messages: channel_settings_schema,
  general_thread_group_messages: channel_settings_schema,
  property_thread_group_messages: channel_settings_schema,
});

// Properties Notifications Section
const propertiesSection = z.object({
  property_updates: channel_settings_schema,
  deal_reminders: channel_settings_schema,
  offer_notifications: channel_settings_schema,
  offer_accepted: channel_settings_schema,
  offer_rejected: channel_settings_schema,
  matching_properties: channel_settings_schema,
  pocket_listings: channel_settings_schema,
  price_change_notifications: channel_settings_schema,
  new_features_alert: channel_settings_schema,
  property_share: channel_settings_schema,
  edit_property_invitation: channel_settings_schema,
  address_request: channel_settings_schema,
  document_upload_email: channel_settings_schema,
});

// Final Notifications Schema
export const notificationsSettingsSchema = z.object({
  profile: profileSection,
  networking: networkingSection,
  messaging: messagingSection,
  properties: propertiesSection,
});

export const preferencesSchema = z.object({
  style_preferences: z.object({
    theme_option: z.enum(["light", "dark", "system"]),
    profile_visibility: z.enum(["public", "private"]),
  }),
  notifications: notificationsSettingsSchema,
});

export type TPreferencesSchema = z.infer<typeof preferencesSchema>;
// The master type for the entire notification settings object
export type TNotificationsSettings = z.infer<
  typeof notificationsSettingsSchema
>;

// A helper type for the keys of the main categories (e.g., 'profile', 'messaging')
export type TNotificationSectionKey = keyof TNotificationsSettings;
