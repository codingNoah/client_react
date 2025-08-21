"use client"; // This is a client component because it uses state.

import { useState, useCallback, useEffect } from "react";
import {
  NotificationCategory,
  type NotificationCategoryState,
} from "@/modules/setting/components/NotificationCategory";
import {
  notificationUIData,
  emailFrequencyOptions,
  smsFrequencyOptions,
  profileEmailFrequencyOptions,
  profileSmsFrequencyOptions,
} from "@/modules/setting/libs/data";
import type {
  TNotificationsSettings,
  TNotificationSectionKey,
} from "@/modules/setting/libs/type";
import { MailIcon, Phone } from "lucide-react";
import { LoadingButton } from "@/components/shared/LoadingButton";
import { Button } from "@/components/ui/button";
import {
  useGetUserPreferencesQuery,
  useUpdateUserPreferencesMutation,
} from "@/redux/api/user/userApi";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiMutation } from "@/hooks/useApiMutation";
import { appToast } from "@/lib/appToast";

// This is your initial state, fetched from a database or a default object.
// It MUST match the TNotificationsSettings structure.
const initialUserSettings: TNotificationsSettings = {
  messaging: {
    general_thread_messages: { email: "daily", sms: "off" },
    general_thread_group_messages: { email: "daily", sms: "instant" },
    property_thread_group_messages: { email: "daily", sms: "instant" },
  },
  networking: {
    connection_requests: { email: "instant", sms: "instant" },
    jv_partner_updates: { email: "daily", sms: "off" },
    team_activity: { email: "weekly", sms: "off" },
    connection_accepted: { email: "instant", sms: "instant" },
  },
  properties: {
    property_updates: { email: "instant", sms: "off" },
    deal_reminders: { email: "daily", sms: "hourly" },
    offer_notifications: { email: "instant", sms: "instant" },
    offer_accepted: { email: "instant", sms: "instant" },
    offer_rejected: { email: "instant", sms: "instant" },
    matching_properties: { email: "daily", sms: "off" },
    pocket_listings: { email: "daily", sms: "off" },
    price_change_notifications: { email: "weekly", sms: "off" },
    new_features_alert: { email: "weekly", sms: "off" },
    property_share: { email: "instant", sms: "off" },
    edit_property_invitation: { email: "instant", sms: "off" },
    address_request: { email: "instant", sms: "instant" },
    document_upload_email: { email: "daily", sms: "off" },
  },
  profile: {
    profile_updates: { email: "weekly", sms: "off" },
    login_alerts: { email: "instant", sms: "instant" },
    badge_unlocks: { email: "daily", sms: "off" },
    ranking_milestones: { email: "daily", sms: "off" },
    new_features_alert: { email: "weekly", sms: "off" },
    profile_view: { email: "off", sms: "off" },
    share_profile: { email: "daily", sms: "off" },
  },
};

/**
 * Bridge Function 1:
 * Transforms a section of the global state (e.g., messaging) into the props
 * needed by the NotificationCategory component.
 */
const transformGlobalStateToCategoryState = (
  sectionKey: TNotificationSectionKey,
  allSettings: TNotificationsSettings,
): NotificationCategoryState => {
  const sectionSettings = allSettings[sectionKey];
  const subcategoryStates = Object.entries(sectionSettings).map(
    ([id, frequencies]) => ({
      id,
      emailFrequency: frequencies.email,
      smsFrequency: frequencies.sms,
    }),
  );

  const getMasterFrequency = (type: "email" | "sms"): string => {
    if (subcategoryStates.length === 0) return "off";
    const firstFreq = subcategoryStates[0][`${type}Frequency`];
    return subcategoryStates.every((s) => s[`${type}Frequency`] === firstFreq)
      ? firstFreq
      : "custom";
  };

  return {
    subcategories: subcategoryStates,
    masterEmailFrequency: getMasterFrequency("email"),
    masterSmsFrequency: getMasterFrequency("sms"),
  };
};

// --- The Main Page Component ---
export const NotificationSettings = () => {
  // The single source of truth for all notification settings.
  const [settings, setSettings] =
    useState<TNotificationsSettings>(initialUserSettings);
  const [updateUserPreferences] = useUpdateUserPreferencesMutation();

  const [executeUpdateUserPreferences, { isLoading: isUpdatingPreferences }] =
    useApiMutation(updateUserPreferences, {
      // 3. Define the condition for a true "business success"
      checkSuccess: (response) => response.success && !!response.data,

      // 4. This runs ONLY if `checkSuccess` returns true
      onSuccess: (_) => {
        appToast.success("Profile updated successfully");
      },

      // 5. This runs if the API call succeeded (2xx) but `checkSuccess` failed
      onBusinessError: (response) => {
        appToast.error("Failed to update profile", {
          description: response.message || "Please try again later.",
        });
      },

      // 6. This runs for API errors (4xx, 5xx)
      onApiError: (data, _) => {
        const errorData = data; // Safely cast here
        appToast.error("Failed to update profile", {
          description: errorData.message || "Please try again later.",
        });

        // Check if a key called action in errorData.error exists
        if (errorData.error?.action) {
          // Handle the specific action case
        }
      },
    });

  const onSubmit = async (data: TNotificationsSettings) => {
    await executeUpdateUserPreferences({
      notifications: { ...data },
    });
  };

  const handleUpdateUserPreferences = () => {
    onSubmit(settings);
  };

  const { data: userPreferences, isLoading: isLoadingPreferences } =
    useGetUserPreferencesQuery();

  useEffect(() => {
    if (userPreferences && userPreferences.data) {
      setSettings((currentSettings) => ({
        ...currentSettings,
        ...userPreferences.data?.notifications,
      }));
    }
  }, [userPreferences]);

  /**
   * Bridge Function 2:
   * Handles the state update from a single NotificationCategory component and merges
   * it back into the main global state object.
   */
  const handleCategoryStateChange = useCallback(
    (
      sectionKey: TNotificationSectionKey,
      updatedCategoryState: NotificationCategoryState,
    ) => {
      setSettings((currentSettings) => {
        // Create a deep copy of the current settings to avoid mutation
        const newSettings = JSON.parse(JSON.stringify(currentSettings));

        // Update the relevant section
        updatedCategoryState.subcategories.forEach((subState) => {
          if (newSettings[sectionKey][subState.id]) {
            newSettings[sectionKey][subState.id].email =
              subState.emailFrequency;
            newSettings[sectionKey][subState.id].sms = subState.smsFrequency;
          }
        });

        // Here you would typically trigger a save to your backend API
        console.log(
          `Saving updated state for section: ${sectionKey}`,
          newSettings,
        );

        return newSettings;
      });
    },
    [],
  );

  if (isLoadingPreferences) {
    return (
      <div className="bg-card p-4 lg:p-8">
        <div className="flex flex-col gap-6">
          <Skeleton className="h-8 w-1/3" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card p-4 lg:p-8">
      <div className="flex flex-col gap-8">
        <header>
          <h1 className="text-card-foreground text-lg font-bold">
            Notifications Settings
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Customise how and when you receive notifications
          </p>
        </header>
        <div className="rounded-lg border">
          <div className="hidden lg:block">
            <div className="bg-accent/40 flex items-center justify-between p-4">
              <div>Notification Type </div>
              <div className="ml-24 flex items-center gap-12 text-sm">
                <div className="flex items-center gap-4">
                  <MailIcon className="size-6" /> Email Frequency
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <Phone className="size-6" /> SMS Frequency
                </div>
              </div>
              <div></div>
            </div>
          </div>
          <div className="max-h-[calc(100dvh-23.9rem)] overflow-y-auto lg:max-h-[calc(100dvh-27.5rem)]">
            {notificationUIData.map((categoryUI) => {
              const sectionKey = categoryUI.key as TNotificationSectionKey;
              // For each category, we derive its specific state from the global state.
              const categoryState = transformGlobalStateToCategoryState(
                sectionKey,
                settings,
              );
              return (
                <NotificationCategory
                  key={sectionKey}
                  categoryTitle={categoryUI.category_title}
                  categoryDescription={categoryUI.category_description}
                  subcategories={categoryUI.subcategories}
                  emailFrequencyOptions={
                    sectionKey === "profile"
                      ? profileEmailFrequencyOptions
                      : emailFrequencyOptions
                  }
                  smsFrequencyOptions={
                    sectionKey === "profile"
                      ? profileSmsFrequencyOptions
                      : smsFrequencyOptions
                  }
                  initialState={categoryState}
                  onStateChange={(newState) =>
                    handleCategoryStateChange(sectionKey, newState)
                  }
                />
              );
            })}
          </div>
        </div>
        <div className="ml-auto space-x-4">
          <Button variant="outline">Discard changes</Button>
          <LoadingButton
            onClick={handleUpdateUserPreferences}
            loadingText="Saving"
            isLoading={isUpdatingPreferences}
          >
            Save changes
          </LoadingButton>
        </div>
      </div>
    </div>
  );
};
