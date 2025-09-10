import { Card } from "@/components/ui/card";
import PropertyBaseCard, { PropertyBaseCardMobile } from "./PropertyBaseCard";
import { Separator } from "@/components/ui/separator";
import { UserCard } from "@/components/shared/UserCard";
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
        {owner ? (
          <UserCard
            name={owner.name}
            location={owner.location}
            profilePicture="https://i.pravatar.cc/150?img=14"
            userId={owner.id}
          />
        ) : (
          <UserCard
            name="John Bale"
            location="Dalles, TX"
            profilePicture="https://i.pravatar.cc/150?img=14"
            userId="12212"
          />
        )}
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
          <UserCard
            name="John Bale"
            size="xs"
            location="Dalles, TX"
            profilePicture="https://i.pravatar.cc/150?img=14"
            userId="12212"
          />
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
