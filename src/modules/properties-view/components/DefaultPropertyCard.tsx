import { Card } from "@/components/ui/card";
import PropertyBaseCard, { PropertyBaseCardMobile } from "./PropertyBaseCard";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Link } from "react-router";
import { BookmarkCheckIcon, MoreVertical } from "lucide-react";
import type { Property, User } from "@/redux/api/property/propertyTypes";
import PropertyMembersAvatar from "@/components/shared/PropertyMembersAvatar";

type DefaultPropertyCardProps = {
  property: Property;
  owner?: User;
};

export default function DefaultPropertyCard({
  property,
  owner,
}: DefaultPropertyCardProps) {
  console.log("property", property);
  return (
    <Card className="bg-card relative flex max-w-[390px] min-w-[300px] shrink-0 grow items-center justify-center p-2">
      <Link to={`/properties/add/${property.propertyID}`}>
        <PropertyBaseCard property={property} />
      </Link>
      <Separator orientation="horizontal" />
      <div className="flex w-full items-center justify-between">
        <div className="flex flex-col gap-3">
          <span className="text-xs leading-[18px] font-normal text-[#4D506B] dark:text-gray-300">
            Shared with
          </span>
          <PropertyMembersAvatar propertyID={property.propertyID} />
        </div>
        <div className="flex flex-col items-end gap-3">
          <span className="text-xs leading-[18px] font-normal text-[#4D506B] dark:text-gray-300">
            Added 5 days ago
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="w-fit">
                <MoreVertical />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem>
                <Link to={`/users`}>View Property</Link>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Link to={`/users/edit`}>Edit Property</Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <div className="bg-card-foreground/30 absolute top-3 right-3 rounded-lg">
        <BookmarkCheckIcon className="text-card" />
      </div>
    </Card>
  );
}
export function DefaultPropertyCardMobile() {
  return (
    <Card className="bg-card relative flex max-w-xl min-w-[300px] shrink-0 grow items-center justify-center p-2">
      <PropertyBaseCardMobile>
        <Separator orientation="horizontal" />
        <div className="flex w-full items-center justify-between">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost">
                <MoreVertical />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem>
                <Link to={`/users`}>View Property</Link>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Link to={`/users/edit`}>Edit Property</Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </PropertyBaseCardMobile>
      <div className="absolute top-1 right-1 rounded-lg">
        <BookmarkCheckIcon className="text-primary" />
      </div>
    </Card>
  );
}
