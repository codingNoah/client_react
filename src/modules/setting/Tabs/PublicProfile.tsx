import { EnhancedInput } from "@/components/shared/EnhancedInput";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  publicProfileSchema,
  type TPublicProfileSchema,
} from "@/lib/schema/settingPage";
import { ProfileHeader } from "@/modules/setting/components/ProfilePictureHeader";
import SettingSection from "@/modules/setting/components/SettingSection";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import UserIcon from "@/assets/images/setting_person.svg?react";
import Phone from "@/assets/images/setting_phone.svg?react";
import Mail from "@/assets/images/setting_email.svg?react";

import BriefcaseBusiness from "@/assets/images/campany.svg?react";
import CaptionsIcon from "@/assets/images/setting_bio.svg?react";
import GlobeIcon from "@/assets/images/web.svg?react";
import InstagramIcon from "@/assets/images/instagram.svg?react";
import LinkedinIcon from "@/assets/images/linkedin.svg?react";
import YoutubeIcon from "@/assets/images/youtube.svg?react";
import FacebookIcon from "@/assets/images/facebook.svg?react";

import { Textarea } from "@/components/ui/textarea";
import { LoadingButton } from "@/components/shared/LoadingButton";
import { Button } from "@/components/ui/button";
import { FormPatternInput } from "@/components/shared/FormPatternInput";
import { cn } from "@/lib/utils";
import { selectCurrentUser } from "@/redux/api/auth/userSlice";
import { useSelector } from "react-redux";
import { useEffect } from "react";
import { useUpdateUserCoreMutation } from "@/redux/api/user/userApi";
import { appToast } from "@/lib/appToast";
import { useApiMutation } from "@/hooks/useApiMutation";
import RegionMultiSelectInput from "@/components/shared/RegionMultiSelectInput";

export function PublicProfile() {
  const currentUser = useSelector(selectCurrentUser);

  const [updateUserCore] = useUpdateUserCoreMutation();

  const [executeUpdateUserCore] = useApiMutation(updateUserCore, {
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

  const form = useForm<TPublicProfileSchema>({
    resolver: zodResolver(publicProfileSchema),
    // Provide default values to initialize the form state
    defaultValues: {
      caption: currentUser?.caption || "",
      firstName: currentUser?.name.split(" ")[0] || "",
      lastName: currentUser?.name.split(" ")[1] || "",
      location: currentUser?.location || "",
      email: currentUser?.email || "",
      facebookLink: currentUser?.social_media.facebook || "",
      instagramLink: currentUser?.social_media.instagram || "",
      linkedinLink: currentUser?.social_media.linkedin || "",
      phoneNumber: currentUser?.phone || "",
      youtubeLink: currentUser?.social_media.youtube || "",
      hidePhoneNumber: currentUser?.hide_number || false,
      hideEmail: currentUser?.hide_email || false,
      companyName: currentUser?.company_name || "",
      companyWebsite: "",
    },
  });

  useEffect(() => {
    if (currentUser) {
      form.reset({
        caption: currentUser.caption || "",
        firstName: currentUser.name.split(" ")[0] || "",
        lastName: currentUser.name.split(" ")[1] || "",
        location: currentUser.location || "",
        email: currentUser.email || "",
        facebookLink: currentUser.social_media.facebook || "",
        instagramLink: currentUser.social_media.instagram || "",
        linkedinLink: currentUser.social_media.linkedin || "",
        phoneNumber: currentUser.phone || "",
        youtubeLink: currentUser.social_media.youtube || "",
        hidePhoneNumber: currentUser.hide_number || false,
        hideEmail: currentUser.hide_email || false,
        companyName: currentUser.company_name || "",
        companyWebsite: "",
      });
    }
  }, [currentUser, form]);

  const onSubmit = async (data: TPublicProfileSchema) => {
    await executeUpdateUserCore({
      name: `${data.firstName} ${data.lastName}`,
      caption: data.caption,
      location: data.location,
      email: data.email,
      phone: data.phoneNumber,
      social_media: {
        facebook: data.facebookLink,
        instagram: data.instagramLink,
        linkedin: data.linkedinLink,
        youtube: data.youtubeLink,
      },
      hide_number: data.hidePhoneNumber,
      hide_email: data.hideEmail,
      company_name: data.companyName,
    });
  };

  return (
    <div className="bg-card rounded-lg p-4">
      <ProfileHeader />
      <div className="flex flex-col gap-4 lg:flex-row">
        <div className="w-full lg:w-10/12">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="w-full space-y-6"
            >
              <div className="flex flex-col gap-6">
                <SettingSection>
                  <div className="flex max-w-56 flex-col gap-4">
                    <h2 className="font-semibold"> About Me </h2>
                    <p className="text-muted-foreground">
                      Update your info to ensure your profile is up to date and
                      stay connected!
                    </p>
                  </div>
                  <div className="flex flex-1 flex-col gap-6 md:flex-row">
                    <div className="flex flex-1 flex-col gap-6">
                      <FormField
                        name="firstName"
                        control={form.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>First Name</FormLabel>
                            <FormControl>
                              {/* Use our reusable component */}
                              <EnhancedInput
                                placeholder="Enter your first name"
                                {...field}
                                showLeftSeparator
                                leftElement={<UserIcon className="size-5" />}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        name="phoneNumber"
                        control={form.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone Number</FormLabel>
                            <FormControl>
                              <div
                                className={cn(
                                  // Base container styles
                                  "border-input bg-popover ring-offset-background flex h-10 w-full items-center rounded-md border text-sm",
                                  // Focus ring behavior for the entire container
                                  "focus-within:ring-ring focus-within:ring-2 focus-within:ring-offset-2",
                                  "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50",
                                  "has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-destructive/20 dark:has-[[aria-invalid=true]]:ring-destructive/40",
                                )}
                              >
                                {/* 1. Left Element (Your Icon) */}
                                <div className="text-muted-foreground flex h-full shrink-0 items-center pr-2 pl-3">
                                  <Phone className="size-5" />
                                </div>

                                {/* 2. Left Separator (Vertical Line) */}
                                <div className="bg-border h-5 w-px shrink-0" />

                                {/* 3. The Actual Input Component */}
                                <FormPatternInput
                                  className={cn(
                                    "h-full w-full flex-1 border-0 bg-transparent px-3 py-2 shadow-none",
                                    "focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none",
                                    "py-6",
                                  )}
                                  format="(###) ###-####"
                                  mask={"_"}
                                  placeholder="(123) 456-7890"
                                  onValueChange={(values) => {
                                    field.onChange(values.value);
                                  }}
                                  value={field.value}
                                  ref={field.ref}
                                  name={field.name}
                                  onBlur={field.onBlur}
                                  disabled={field.disabled}
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="hidePhoneNumber"
                        render={({ field }) => (
                          <FormItem className="ml-auto flex flex-row items-center space-y-0 space-x-3 pt-2">
                            <FormControl>
                              <Checkbox
                                // Manually connect the checked state and the change handler
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>Hide Phone Number</FormLabel>
                              <FormMessage />
                            </div>
                          </FormItem>
                        )}
                      />
                      <FormField
                        name="location"
                        control={form.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Location</FormLabel>
                            <FormControl>
                              <RegionMultiSelectInput
                                value={
                                  field.value
                                    ? [{ label: field.value, kind: "city" }]
                                    : []
                                }
                                onChange={(regions) =>
                                  field.onChange(regions[0]?.label ?? "")
                                }
                                allowedKinds={["city"]}
                                placeholder="Search cities only"
                                showInlineChips={true}
                                showChipsAbove={false}
                                multi={false}
                                rightElement={null}
                                showSearchAgainOnSingle={false}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="flex flex-1 flex-col gap-6">
                      <FormField
                        name="lastName"
                        control={form.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Last Name</FormLabel>
                            <FormControl>
                              <EnhancedInput
                                placeholder="Enter your last name"
                                {...field}
                                showLeftSeparator
                                leftElement={<UserIcon className="size-5" />}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        name="email"
                        control={form.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                              <EnhancedInput
                                placeholder="Enter your email"
                                {...field}
                                showLeftSeparator
                                leftElement={<Mail className="size-5" />}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="hideEmail"
                        render={({ field }) => (
                          <FormItem className="ml-auto flex flex-row items-center space-y-0 space-x-3 pt-2">
                            <FormControl>
                              <Checkbox
                                // Manually connect the checked state and the change handler
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>Hide Email</FormLabel>
                              <FormMessage />
                            </div>
                          </FormItem>
                        )}
                      />
                      <FormField
                        name="caption"
                        control={form.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>About Me</FormLabel>
                            <FormControl>
                              <div className="border-input bg-popover relative">
                                <div className="text-muted-foreground pointer-events-none absolute start-0 top-2 -left-1 flex items-center justify-center border-r ps-3 pr-2 peer-disabled:opacity-50">
                                  <CaptionsIcon className="size-5" />
                                  <span className="sr-only">About</span>
                                </div>
                                <Textarea
                                  {...field}
                                  placeholder="Enter your about me"
                                  className="peer ps-12"
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </SettingSection>
                <SettingSection>
                  <div className="flex max-w-56 flex-col gap-4">
                    <h2 className="font-semibold"> Social info </h2>
                    <p className="text-muted-foreground">
                      Link your social media accounts to share more about
                      yourself!
                    </p>
                  </div>
                  <div className="flex flex-1 flex-col gap-6 md:flex-row">
                    <div className="flex flex-1 flex-col gap-6">
                      <FormField
                        name="facebookLink"
                        control={form.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <EnhancedInput
                                placeholder="Enter your Facebook link"
                                {...field}
                                showLeftSeparator
                                leftElement={
                                  <FacebookIcon className="size-5" />
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        name="youtubeLink"
                        control={form.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <EnhancedInput
                                placeholder="Enter your YouTube link"
                                {...field}
                                showLeftSeparator
                                leftElement={<YoutubeIcon className="size-5" />}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="flex flex-1 flex-col gap-6">
                      <FormField
                        name="instagramLink"
                        control={form.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <EnhancedInput
                                placeholder="Enter your Instagram link"
                                {...field}
                                showLeftSeparator
                                leftElement={
                                  <InstagramIcon className="size-5" />
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        name="linkedinLink"
                        control={form.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <EnhancedInput
                                placeholder="Enter your LinkedIn link"
                                {...field}
                                showLeftSeparator
                                leftElement={
                                  <LinkedinIcon className="size-5" />
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </SettingSection>
                <SettingSection>
                  <div className="flex max-w-56 flex-col gap-4">
                    <h2 className="font-semibold"> Company Information </h2>
                    <p className="text-muted-foreground">
                      Link your company information
                    </p>
                  </div>
                  <div className="flex flex-1 flex-col gap-6 md:flex-row">
                    <div className="flex flex-1 flex-col gap-6">
                      <FormField
                        name="companyName"
                        control={form.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <EnhancedInput
                                placeholder="Enter your company name"
                                {...field}
                                showLeftSeparator
                                leftElement={
                                  <BriefcaseBusiness className="size-5" />
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="flex flex-1 flex-col gap-6">
                      <FormField
                        name="companyWebsite"
                        control={form.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <EnhancedInput
                                placeholder="Enter your company website"
                                {...field}
                                showLeftSeparator
                                leftElement={<GlobeIcon className="size-5" />}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </SettingSection>
                <div className="ml-auto space-x-4">
                  <Button variant="outline" onClick={() => form.reset()}>
                    Discard changes
                  </Button>
                  <LoadingButton
                    isLoading={form.formState.isSubmitting}
                    loadingText="Saving"
                  >
                    Save changes
                  </LoadingButton>
                </div>
              </div>
            </form>
          </Form>
        </div>
        <div className="hidden w-2/12 flex-col gap-4 md:flex">
          <p>hello</p>
        </div>
      </div>
    </div>
  );
}
