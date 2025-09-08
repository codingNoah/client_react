import { PropertyMap } from "@/components/maps/PropertyMap";
import { useState } from "react";
import PublishedImageGallery from "./components/PublishedImageGallery";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
  ArrowLeft,
  Heart,
  Share2,
  MoreHorizontal,
  Copy,
  Flag,
  MapPin,
  Bed,
  Bath,
  Ruler,
  Home,
  Gavel,
  Building2,
  MessageSquare,
  Undo2,
  Handshake,
  ChevronDown,
} from "lucide-react";
import { Link } from "react-router";
import { UserCard } from "@/components/shared/UserCard";
import { Card } from "@/components/ui/card";
import { DealOverview } from "./components/DealOverview";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import PropertyMembers from "./components/PropertyMembers";
import { PropertyThreads } from "./components/PropertyThreads";
import { PropertyStats } from "./components/PropertyStats";
import OfferSummary from "./components/OfferSummary";
import { JVUsers } from "./components/JVUsers";
const images: string[] = [
  "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1523217582562-09d0def993a6?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1501183638710-841dd1904471?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1505839673365-e3971f8d9184?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1501183638710-841dd1904471?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1505839673365-e3971f8d9184?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1505839673365-e3971f8d9184?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1502673530728-f79b4cab31b1?auto=format&fit=crop&w=1600&q=80",
];
export default function PublishedProperty() {
  const OwnerCard = () => (
    <div
      className="bg-muted flex items-center justify-between rounded-lg border p-4"
      aria-label="Contact Owner"
    >
      <UserCard
        name="John Make"
        profilePicture="/src/assets/profile-1.jpg"
        location="New York, NY"
      />
      <div className="text-primary flex items-center gap-3">
        <button
          className="bg-primary/10 hover:bg-primary/20 rounded-md p-2 transition-colors"
          aria-label="View properties"
        >
          <Building2 className="h-5 w-5" />
        </button>
        <button
          className="bg-primary/10 hover:bg-primary/20 rounded-md p-2 transition-colors"
          aria-label="Message"
        >
          <MessageSquare className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
  function MobileMapCollapsible() {
    const [open, setOpen] = useState(false);
    return (
      <Collapsible
        open={open}
        onOpenChange={setOpen}
        className="flex flex-col gap-3 rounded-lg"
      >
        <CollapsibleTrigger className="bg-muted/60 flex w-full items-center justify-between rounded-lg px-4 py-2 text-left">
          <span className="text-foreground text-base font-semibold tracking-tight">
            Property Map
          </span>
          <ChevronDown
            className={`text-muted-foreground h-5 w-5 transition-transform duration-300 ${open ? "rotate-180" : "rotate-0"}`}
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down overflow-hidden">
          <div className="mt-2 h-64 w-full overflow-hidden rounded-md border">
            <PropertyMap />
          </div>
        </CollapsibleContent>
      </Collapsible>
    );
  }

  return (
    <div className="bg-card flex flex-col gap-4 rounded-lg p-1 pb-20 md:p-4 md:pb-4">
      {/* pb added for mobile bottom bar spacing */}
      <div className="pageheader flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/listings" aria-label="Back">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <span className="hidden tracking-tight md:inline">Back</span>
        </div>
        <div className="flex flex-wrap items-center gap-1 md:gap-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Save"
                  className="md:size-auto md:px-3 md:py-2"
                >
                  <Heart className="h-4 w-4" />
                  <span className="hidden md:inline">Save</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Save</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Share"
                  className="md:size-auto md:px-3 md:py-2"
                >
                  <Share2 className="h-4 w-4" />
                  <span className="hidden md:inline">Share</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Share</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="More actions"
                className="md:size-auto md:px-3 md:py-2"
              >
                <MoreHorizontal className="h-4 w-4" />
                <span className="hidden md:inline">More</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <Copy className="mr-2 h-4 w-4" />
                Copy link
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Flag className="mr-2 h-4 w-4" />
                Report
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <div className="pagecontainer flex flex-col gap-4">
        <div className="InfoSectionOne flex gap-4">
          <div className="leftside flex w-full flex-col gap-4 lg:w-[70%]">
            <div className="gallerysection flex flex-col gap-4 lg:flex-row">
              <div className="gallery lg:flex-3/4">
                <PublishedImageGallery images={images} />
              </div>
              <div className="mapsection hidden lg:block lg:flex-1/4">
                <PropertyMap />
              </div>
            </div>
            <div className="propinfosection">
              <div className="publicinfo mt-4 flex justify-between">
                <div className="w-full space-y-4 self-end">
                  <div className="border-primary bg-muted/40 rounded-lg border p-2 text-center lg:hidden">
                    <div className="text-muted-foreground text-sm tracking-tight">
                      Entry Cost:
                    </div>
                    <div className="text-foreground text-lg font-semibold tracking-tight">
                      $19,500{" "}
                      <span className="text-base font-medium">+ CC/TC</span>
                    </div>
                  </div>
                  {/* Address */}
                  <div className="flex items-center gap-2">
                    <MapPin className="h-7 w-7 text-red-500" />
                    <span className="text-foreground text-lg leading-snug tracking-tight md:text-2xl lg:text-3xl">
                      123 Main St. Springfield IL 54186
                    </span>
                  </div>

                  {/* Basic stats */}
                  <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
                    <div className="flex items-center gap-2">
                      <Bed className="text-muted-foreground h-5 w-5" />
                      <span>
                        <span className="font-semibold">3</span> Beds
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Bath className="text-muted-foreground h-5 w-5" />
                      <span>
                        <span className="font-semibold">2</span> Baths
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Ruler className="text-muted-foreground h-5 w-5" />
                      <span>
                        <span className="font-semibold">2,210</span> Sqft
                      </span>
                    </div>
                  </div>

                  {/* Feature chips */}
                  {/* Feature chips: reduce columns on mid (lg) screens to avoid squeezing */}
                  <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
                    {/* Property Type */}
                    <div className="flex items-center gap-4">
                      <div className="bg-muted text-muted-foreground flex h-12 w-12 items-center justify-center rounded-lg">
                        <Home className="h-6 w-6" />
                      </div>
                      <div className="text-sm leading-tight">
                        <div className="text-muted-foreground mb-1">
                          Property Type
                        </div>
                        <div className="text-foreground font-semibold">
                          Single Family
                        </div>
                      </div>
                    </div>
                    {/* Year Built */}
                    <div className="flex items-center gap-4">
                      <div className="bg-muted text-muted-foreground flex h-12 w-12 items-center justify-center rounded-lg">
                        <Gavel className="h-6 w-6" />
                      </div>
                      <div className="text-sm leading-tight">
                        <div className="text-muted-foreground mb-1">
                          Year Built
                        </div>
                        <div className="text-foreground font-semibold">
                          1980
                        </div>
                      </div>
                    </div>
                    {/* HOA */}
                    <div className="flex items-center gap-4">
                      <div className="bg-muted text-muted-foreground flex h-12 w-12 items-center justify-center rounded-lg">
                        HOA
                      </div>
                      <div className="text-sm leading-tight">
                        <div className="text-muted-foreground mb-1">HOA</div>
                        <div className="text-foreground font-semibold">
                          $0/mo
                        </div>
                      </div>
                    </div>
                    {/* Lot Area */}
                    <div className="flex items-center gap-4">
                      <div className="bg-muted text-muted-foreground flex h-12 w-12 items-center justify-center rounded-lg">
                        <Ruler className="h-6 w-6" />
                      </div>
                      <div className="text-sm leading-tight">
                        <div className="text-muted-foreground mb-1">
                          Lot Area
                        </div>
                        <div className="text-foreground font-semibold">
                          2,240 sqft
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="lg:hidden">
                    <DealOverview />
                  </div>

                  {/* Mobile / Tablet Collapsible Property Map */}
                  <div className="lg:hidden">
                    <MobileMapCollapsible />
                  </div>
                  <div className="lg:hidden">
                    <PropertyMembers />
                  </div>
                </div>
                <div className="hidden w-fit lg:block">
                  {/* Entry Cost & Actions */}
                  <div className="space-y-4">
                    {/* Entry Cost Card */}
                    <div className="border-primary bg-muted/40 rounded-lg border p-2 text-center">
                      <div className="text-muted-foreground text-sm tracking-tight">
                        Entry Cost:
                      </div>
                      <div className="text-foreground text-lg font-semibold tracking-tight">
                        $19,500{" "}
                        <span className="text-base font-medium">+ CC/TC</span>
                      </div>
                    </div>
                    {/* Published Button */}
                    <div className="hidden space-y-4 lg:block">
                      <Button className="w-full" size="lg" variant="default">
                        Make Offer
                      </Button>
                      {/* View Details Button */}
                      <Button
                        variant="outline"
                        className="w-full justify-between font-medium"
                      >
                        <span>View Property Details</span>
                        <Undo2 className="text-muted-foreground h-5 w-5 rotate-90" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="privateInfo">
              {/* Stats & JV / Offers Section */}
              <div className="flex flex-col gap-4">
                {/* Stats Row */}
                <PropertyStats />
                {/* JV Partners & Offers */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {/* JV Partners Card */}
                  <JVUsers />
                  {/* Offers Card */}
                  <OfferSummary />
                  <div className="lg:hidden">
                    <PropertyThreads />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="rightside hidden lg:block lg:w-[30%]">
            <div className="flex flex-col gap-4">
              {/* Deal Overview Card */}
              <DealOverview /> {/* Offers Deadline */}
              {/* Contact Card */}
              <OwnerCard />
              <div>
                {/* Shared With & Property Threads */}
                <div className="flex flex-col gap-6">
                  {/* Shared With */}
                  <PropertyMembers />
                  {/* Property Threads */}
                  <PropertyThreads />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="ComponentSection">
          <Card className="flex h-96 w-full items-center justify-center">
            <div>Comp Section</div>
          </Card>
        </div>
        <div className="PropertyOverview"></div>
      </div>
      {/* Mobile / Tablet Bottom Action Bar */}
      <div className="bg-background/95 supports-[backdrop-filter]:bg-background/60 fixed right-0 bottom-0 left-0 z-50 border-t backdrop-blur lg:hidden">
        <div className="grid h-14 w-full grid-cols-2">
          <Button
            variant="ghost"
            className="flex h-full flex-col items-center justify-center gap-1 rounded-none text-xs font-medium"
            onClick={() => console.log("Contact Owner")}
            aria-label="Contact Owner"
          >
            <MessageSquare className="h-5 w-5" />
            Contact
          </Button>
          <Button
            className="bg-primary text-primary-foreground hover:bg-primary/90 flex h-full flex-col items-center justify-center gap-1 rounded-none text-xs font-medium"
            onClick={() => console.log("Make Offer")}
            aria-label="Make Offer"
          >
            <Handshake className="h-5 w-5" />
            Make Offer
          </Button>
        </div>
      </div>
    </div>
  );
}
