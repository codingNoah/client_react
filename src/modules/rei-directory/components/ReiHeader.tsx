import { Card } from "@/components/ui/card";
import { EnhancedInput } from "@/components/shared/EnhancedInput";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Search, User, MapPin, ChevronDown, Plus, ChevronsUpDownIcon, Filter } from "lucide-react";
import ReiDirectoryLogo from "@/assets/images/reidirectory_com.svg";
import { useIsMobile } from "@/hooks/use-mobile";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

export default function ReiHeader() {

    const isMobile = useIsMobile()

    const FilterComponents = () => (
        <>
            <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4 w-full lg:w-auto lg:flex-nowrap flex-1 max-w-5xl pr-4">
                <EnhancedInput

                    placeholder="Search By Name"
                    leftElement={<User className="h-5 w-5 text-primary" />}
                    rightElement={<Search className="h-5 w-5 text-muted-foreground" />}
                    containerClassName="w-full sm:w-auto flex-1"
                />

                <EnhancedInput
                    placeholder="Select City"
                    leftElement={<MapPin className="h-5 w-5 text-destructive" />}
                    rightElement={<Search className="h-5 w-5 text-muted-foreground" />}
                    containerClassName="w-full sm:w-auto flex-1"
                />

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="w-full sm:w-auto justify-between min-w-[150px]">
                            <span>Expertise</span>
                            <ChevronDown className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                        <DropdownMenuItem>Wholesaling</DropdownMenuItem>
                        <DropdownMenuItem>Fix & Flip</DropdownMenuItem>
                        <DropdownMenuItem>Landlording</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </>
    )
    return (
        <Card className="p-4 bg-card border-none rounded-lg shadow-none">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
                {/* Logo */}

                {
                    isMobile ? (
                        <div className="w-full space-y-2">
                            <Collapsible className='flex w-full  flex-col gap-2'>
                                <div className="flex items-start justify-between gap-2 w-full lg:w-auto">
                                    <img src={ReiDirectoryLogo} alt="REI Directory" className="h-8 w-auto" />
                                    <CollapsibleTrigger asChild>
                                        <Button variant='outline'>
                                            <Filter />
                                            <span className=''>Filter</span>
                                        </Button>
                                    </CollapsibleTrigger>
                                </div>
                                <CollapsibleContent className='data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down flex flex-col gap-2 overflow-hidden transition-all duration-300 p-1'>
                                    <FilterComponents />
                                </CollapsibleContent>
                            </Collapsible>

                            <div className="w-full lg:w-auto">
                                <Button className="w-full bg-primary/10 text-primary hover:bg-primary/20 font-semibold">
                                    <Plus className="h-5 w-5" />
                                    Invite to Directory
                                </Button>
                            </div>

                        </div>
                    ) : (
                        <>
                            <div className="flex-shrink-0">
                                <img src={ReiDirectoryLogo} alt="REI Directory" className="h-10" />
                            </div>

                            {/* Search and filter controls */}
                            <FilterComponents />

                            {/* Invite Button */}
                            <div className="w-full lg:w-auto">
                                <Button className="w-full bg-primary/10 text-primary hover:bg-primary/20 font-semibold">
                                    <Plus className="h-5 w-5" />
                                    Invite to Directory
                                </Button>
                            </div>
                        </>
                    )
                }

            </div>
        </Card>
    );
}
