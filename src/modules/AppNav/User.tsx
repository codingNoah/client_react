import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { ChevronDown } from "lucide-react"
import DefaultProfile from "@/assets/default_profile.webp"
import { Link } from "react-router"  // 1) import Link
import { logOut } from "@/redux/api/auth/userSlice"
import { useAppDispatch } from "@/redux/hook"

// 2) menuItems is now an object with label + href


export default function UserAvatar() {
    const dispatch = useAppDispatch();

    const handleLogout = () => {
        dispatch(logOut());
    };

    const menuItems = [
        { label: "Dashboard", href: "/dashboard" },
        { label: "HomeDispo Profile", href: "/profile" },
        { label: "My Settings", href: "/settings" },
        { label: "Link REICB", href: "/link-reicb" },
        { label: "Support", href: "/support" },
        { label: "Sign out", href: "#", onClick: handleLogout },
    ];
    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <div className="flex items-center space-x-2 md:border cursor-pointer hover:bg-hover rounded-lg px-3 py-2 transition-colors">
                        <div className="w-8 h-8 rounded-full overflow-hidden">
                            <img src={DefaultProfile} alt="Profile" className="w-full h-full object-cover" />
                        </div>
                        <span className="text-sm font-medium text-text-main">Shad</span>
                        <ChevronDown className="w-4 h-4 text-text-muted" />
                    </div>
                </TooltipTrigger>

                <TooltipContent
                    align="end"
                    side="bottom"
                    className="p-0 w-80 rounded-lg bg-popover border-none [&_svg]:bg-popover [&_svg]:fill-popover [&_svg]:h-8 [&_svg]:w-6"
                >
                    <Card className="rounded-lg border-none bg-popover shadow">
                        <CardContent className="p-0">
                            {/* Background Image Header */}
                            <div
                                className="h-24 w-full bg-center relative"
                                style={{ backgroundImage: "url('/placeholder.svg?height=256&width=256')" }}
                            >
                                <div className="absolute inset-0 bg-black/20 rounded-t-lg" />
                            </div>

                            {/* Profile Section */}
                            <div className="px-6 pb-4 -mt-8 relative">
                                <div className="flex flex-col items-center">
                                    <Avatar className="w-16 h-16 border-4 shadow-lg">
                                        <AvatarImage src="/placeholder.svg?height=64&width=64" alt="John Bale" />
                                        <AvatarFallback className="bg-pink-500 text-white text-lg font-semibold">JB</AvatarFallback>
                                    </Avatar>

                                    <div className="text-center mt-3 mb-4">
                                        <h3 className="font-semibold text-lg">John Bale</h3>
                                        <p className="text-sm text-muted-foreground">fuaadmuhel2@gmail.com</p>
                                    </div>
                                </div>

                                <Separator className="mb-2" />

                                {/* 3) Wrap each Button in a Link */}
                                <div className="space-y-1 flex flex-col text-start">
                                    {menuItems.map(({ label, href, onClick }) => (
                                        <Link to={href} key={href} className="w-fit">
                                            <Button variant="ghost" onClick={onClick || (() => {})}>{label}</Button>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    )
}
