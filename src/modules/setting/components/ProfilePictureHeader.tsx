import * as React from "react";
import { Camera } from "lucide-react";
import { cn } from "@/lib/utils";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import DefaultProfile from "@/assets/default_profile.webp"
import { ImageModal } from "@/components/shared/ImageModal";


interface ProfileHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
    /** URL for the main cover photo. */
    coverPhotoUrl?: string;
    /** URL for the user's profile picture. */
    profileImageUrl?: string;
    /** Optional click handler for the profile picture. */
    onProfileImageClick?: () => void;
    /** Optional click handler for the 'Change Cover Photo' button. */
    onCoverPhotoClick?: () => void;
}

// A default cover photo to use as a fallback
const DEFAULT_COVER_PHOTO = "https://images.unsplash.com/photo-1598228723793-52759bba239c?q=80&w=2160&auto=format&fit=crop";


export function ProfileHeader({
    coverPhotoUrl = DEFAULT_COVER_PHOTO,
    profileImageUrl,
    onProfileImageClick,
    onCoverPhotoClick,
    className,
    ...props
}: ProfileHeaderProps) {
    return (
        // Add padding to the bottom of the container to make space for the overlapping avatar.
        <div className={cn("pb-20", className)} {...props}>
            <div className="relative">
                {/* Cover Photo Section */}
                <div className="h-40 md:h-56 w-full rounded-lg overflow-hidden relative bg-muted">
                    <img
                        src={coverPhotoUrl}
                        alt="Cover photo"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/20" /> {/* Optional overlay for text readability */}
                    <ImageModal onImageDelete={() => console.log("Image deleted")} title="Select Image" onImageSelect={(image) => console.log("Selected image:", image)} currentImage={null}>
                        <Button
                            size="sm"
                            variant="secondary"
                            className="absolute bottom-3 right-3"
                        >
                            <Camera className="h-4 w-4 mr-2" />
                            Change Cover Photo
                        </Button>
                    </ImageModal>
                </div>

                {/* Profile Picture Section */}
                {/* This div is positioned relative to the container above. */}
                {/* top-full: Pushes it to the bottom edge of the parent. */}
                {/* transform -translate-y-1/2: Pulls it up by half its own height, centering it on the edge. */}
                <div className="absolute top-full left-4 md:left-8 transform -translate-y-3/4">
                    <Avatar
                        className={cn(
                            "h-28 w-28 rounded-lg md:h-52 md:w-52 ",
                            onProfileImageClick && "cursor-pointer"
                        )}
                        onClick={onProfileImageClick}
                    >
                        <AvatarImage src={profileImageUrl} alt="User profile" className="rounded-lg" />
                        <AvatarFallback>
                            <img src={DefaultProfile} alt="Default profile" className="rounded-lg" />
                        </AvatarFallback>
                    </Avatar>
                </div>
            </div>
        </div>
    );
}