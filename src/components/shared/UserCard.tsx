import DefaultProfile from "@/assets/default_profile.webp";
import { Eye, Mail, MapPin, Phone, UserPlus, X } from "lucide-react";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useState } from "react";

type prop = {
    name: string
    connection: string
    location: string
    expertise: string[]
    phone?: string
    email?: string
    profilePicture: string

}
export function UserCard({ name, location, connection, profilePicture, email, phone }: prop) {
    const [open, setOpen] = useState(false);
    return (
        <HoverCard open={open} onOpenChange={setOpen} openDelay={200} closeDelay={100}>
            <div className="flex gap-1">
                <HoverCardTrigger asChild>
                    <img
                        src={profilePicture || DefaultProfile}
                        alt="Profile"
                        className="rounded-lg size-12 mr-4 cursor-pointer"
                    />
                </HoverCardTrigger>
                <div className="flex flex-col gap-1 ">
                    <div className="flex items-center gap-2">
                        <span>{name}</span>
                        •
                        <span className="text-muted-foreground text-sm">{connection}</span>
                    </div>
                    <div className="space-x-2">
                        <MapPin className="text-destructive inline-block size-5" />
                        <span className="text-muted-foreground text-sm">{location || 'N/A'}</span>
                    </div>
                </div>
            </div>
            <HoverCardContent className="w-max relative">
                <Button
                    variant="ghost"
                    size="sm"
                    className="absolute top-1 right-1 h-6 w-6 p-0 rounded-full"
                    onClick={() => setOpen(false)}
                >
                    <X className="h-4 w-4" />
                </Button>
                <div className="flex flex-col gap-4">
                    <div className="flex justify-between space-x-4">
                        <Avatar className="size-16 rounded-lg">
                            <AvatarImage src={profilePicture || DefaultProfile} />
                            <AvatarFallback>{name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="space-y-1 flex-1">
                            <h4 className="text-sm font-semibold">{name}</h4>
                            <div className="flex items-center pt-2">
                                <MapPin className="mr-2 h-4 w-4 opacity-70 text-destructive" />{" "}
                                <span className="text-xs text-muted-foreground">
                                    {location || 'N/A'}
                                </span>
                            </div>
                            <div className="flex items-center pt-1">
                                <Mail className="mr-2 h-4 w-4 opacity-70" />{" "}
                                <span className="text-xs text-muted-foreground">
                                    {email || 'N/A'}
                                </span>
                            </div>
                            <div className="flex items-center pt-1">
                                <Phone className="mr-2 h-4 w-4 opacity-70" />{" "}
                                <span className="text-xs text-muted-foreground">
                                    {phone || 'N/A'}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="default" className="w-1/2 text-center">
                            <UserPlus className="mr-2 h-4 w-4" /> Connect
                        </Button>
                        <Button variant="ghost" className="w-1/2 text-center">
                            <Eye className="mr-2 h-4 w-4" /> View Profile
                        </Button>
                    </div>
                </div>
            </HoverCardContent>
        </HoverCard>
    )
}
