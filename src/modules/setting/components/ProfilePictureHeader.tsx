import * as React from "react";
import { Camera } from "lucide-react";
import { cn } from "@/lib/utils";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import DefaultProfile from "@/assets/default_profile.webp";
import { ImageModal } from "@/components/shared/ImageModal";
import { S3Image } from "@/components/shared/S3Image";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "@/redux/api/auth/userSlice";
import { useApiMutation } from "@/hooks/useApiMutation";
import { appToast } from "@/lib/appToast";
import { useUpdateUserCoreMutation } from "@/redux/api/user/userApi";

interface ProfileHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  /** URL for the main cover photo. */
  coverPhotoUrl?: string; // fallback image if no s3 cover key
  /** Fallback URL for the user's profile picture (used if no s3 key). */
  profileImageUrl?: string;
  /** Optional click handler for the profile picture. */
  onProfileImageClick?: () => void;
  /** Optional click handler for the 'Change Cover Photo' button. */
  onCoverPhotoClick?: () => void;
}

// A default cover photo to use as a fallback
const DEFAULT_COVER_PHOTO =
  "https://images.unsplash.com/photo-1598228723793-52759bba239c?q=80&w=2160&auto=format&fit=crop";

export function ProfileHeader({
  coverPhotoUrl = DEFAULT_COVER_PHOTO,
  profileImageUrl,
  onProfileImageClick: _onProfileImageClick,
  onCoverPhotoClick: _onCoverPhotoClick,
  className,
  ...props
}: ProfileHeaderProps) {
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

  return (
    // Add padding to the bottom of the container to make space for the overlapping avatar.
    <div className={cn("pb-20", className)} {...props}>
      <div className="relative">
        {/* Cover Photo Section */}
        <div className="bg-muted relative h-40 w-full overflow-hidden rounded-lg md:h-56">
          <S3Image
            s3Key={currentUser?.cover_img || undefined}
            variant="banner"
            alt="Cover photo"
            fallbackSrc={coverPhotoUrl}
            className="h-full w-full rounded-lg object-cover"
          />
          <div className="absolute inset-0 bg-black/20" />{" "}
          {/* Optional overlay for text readability 
          
          - on Save Image 
          - on Delete Image
          - S3 key for current image if exists

          /Internal work
          - upload the image to S3 only if the user clicks save and call the onsave callback with the S3 key
          - show the save and cancel buttons only when there are unsaved changes(currentImage different from initialImage)
          - the cancel will Just reset to inital image if have any or null if we don't 
          - show delete button only if there is a initialImage and no unsaved changes
          - for the s3 key get the preview and download url by api call for inial image , use the download url for edit
          */}
          <ImageModal
            title="Select Image"
            s3Key={currentUser?.cover_img}
            module="USER_BANNER"
            entityId={currentUser?.id || ""}
            onSave={async (newKey) => {
              console.log("Saved new banner key", newKey);
              await executeUpdateUserCore({ cover_img: newKey });
            }}
            onDelete={async () => {
              await executeUpdateUserCore({ cover_img: null });
            }}
          >
            <Button
              size="sm"
              variant="secondary"
              className="absolute right-3 bottom-3"
            >
              <Camera className="mr-2 h-4 w-4" />
              Change Cover Photo
            </Button>
          </ImageModal>
        </div>

        {/* Profile Picture Section */}
        {/* This div is positioned relative to the container above. */}
        {/* top-full: Pushes it to the bottom edge of the parent. */}
        {/* transform -translate-y-1/2: Pulls it up by half its own height, centering it on the edge. */}
        <div className="absolute top-full left-4 -translate-y-3/4 transform md:left-8">
          <ImageModal
            title="Select Profile Image"
            s3Key={currentUser?.img}
            module="USER_PROFILE_PHOTO"
            entityId={currentUser?.id || ""}
            onSave={async (newKey) => {
              await executeUpdateUserCore({ img: newKey });
            }}
            onDelete={async () => {
              await executeUpdateUserCore({ img: null });
            }}
          >
            <div className="group relative inline-block">
              <Avatar
                className={cn(
                  "h-28 w-28 rounded-lg md:h-52 md:w-52",
                  "transition-shadow",
                  "group-hover:shadow-lg",
                  "cursor-pointer overflow-hidden",
                )}
              >
                <S3Image
                  s3Key={currentUser?.img || undefined}
                  variant="profile"
                  alt="User profile"
                  fallbackSrc={profileImageUrl || DefaultProfile}
                  className="h-full w-full rounded-lg object-cover"
                  showSkeleton
                />
              </Avatar>
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-lg bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                <Camera className="h-6 w-6 text-white" />
              </span>
            </div>
          </ImageModal>
        </div>
      </div>
    </div>
  );
}
