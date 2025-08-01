// We add the 'key' property here to link each UI block to a key in our Zod schema.
export const notificationUIData = [
  {
    key: "messaging",
    category_title: "Messaging",
    category_description: "Control how you’re notified about messages",
    subcategories: [
      { id: "general_thread_messages", label: "General Thread messages" },
      {
        id: "general_thread_group_messages",
        label: "General Thread Group messages",
      },
      {
        id: "property_thread_group_messages",
        label: "Property Thread Group Messages",
      },
    ],
  },
  {
    key: "networking",
    category_title: "Networking",
    category_description: "Manage your network connection notifications",
    subcategories: [
      { id: "connection_requests", label: "New connection requests" },
      { id: "jv_partner_updates", label: "Partnership or JV requests" },
      { id: "team_activity", label: "Team members add / update properties" },
      { id: "connection_accepted", label: "Accepted connection requests" },
    ],
  },
  {
    key: "properties",
    category_title: "Properties",
    category_description:
      "Notifications related to your real estate properties",
    subcategories: [
      { id: "property_updates", label: "For changes to your properties" },
      {
        id: "deal_reminders",
        label: "Reminders for offer deadlines and closing dates",
      },
      { id: "offer_notifications", label: "For new property offers" },
      { id: "offer_accepted", label: "When your offer is accepted" },
      { id: "offer_rejected", label: "When your offer is rejected" },
      {
        id: "matching_properties",
        label: "For properties matching your criteria",
      },
      { id: "pocket_listings", label: "For exclusive pocket listings" },
      {
        id: "price_change_notifications",
        label: "When tracked properties change price",
      },
      {
        id: "new_features_alert",
        label: "Notified about new property search features",
      }, // Note: duplicate id
      { id: "property_share", label: "When properties are shared with you" },
      {
        id: "edit_property_invitation",
        label: "For invitations to edit property details",
      },
      {
        id: "address_request",
        label: "For address requests on your properties",
      },
      { id: "document_upload_email", label: "For property document uploads" },
    ],
  },
  {
    key: "profile",
    category_title: "Profile",
    category_description:
      "Control notifications related to your profile activity",
    subcategories: [
      { id: "profile_updates", label: "When your profile is updated" },
      { id: "login_alerts", label: "For new login activities" },
      { id: "badge_unlocks", label: "Notified when you earn new badges" },
      { id: "ranking_milestones", label: "Notified when you reach milestones" },
      {
        id: "new_features_alert",
        label: "Notified about new profile features",
      }, // Note: duplicate id
      { id: "profile_view", label: "When someone views your profile" },
      { id: "share_profile", label: "When a profile is shared with you" },
    ],
  },
];

export const emailFrequencyOptions = [
  { value: "off", label: "Off" },
  { value: "instant", label: "Instant" },
  { value: "5_minutes", label: "5 Minutes" },
  { value: "15_minutes", label: "15 Minutes" },
  { value: "30_minutes", label: "30 Minutes" },
  { value: "1_hour", label: "1 Hour" },
  { value: "2_hours", label: "2 Hours" },
  { value: "4_hours", label: "4 Hours" },
  { value: "8_hours", label: "8 Hours" },
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
];
export const profileEmailFrequencyOptions = [
  { value: "off", label: "Off" },
  { value: "instant", label: "Instant" },
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
];

export const smsFrequencyOptions = [
  { value: "off", label: "Off" },
  { value: "instant", label: "Instant" },
  { value: "5_minutes", label: "5 Minutes" },
  { value: "15_minutes", label: "15 Minutes" },
  { value: "30_minutes", label: "30 Minutes" },
  { value: "1_hour", label: "1 Hour" },
  { value: "2_hours", label: "2 Hours" },
  { value: "4_hours", label: "4 Hours" },
  { value: "8_hours", label: "8 Hours" },
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
];
export const profileSmsFrequencyOptions = [
  { value: "off", label: "Off" },
  { value: "instant", label: "Instant" },
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
];
