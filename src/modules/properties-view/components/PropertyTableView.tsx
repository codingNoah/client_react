import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import PropertyBaseTableCell from "./PropertyBaseTableCell";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreVertical } from "lucide-react";
import { Link } from "react-router";
import type {
  Property,
  SharedProperty,
} from "@/redux/api/property/propertyTypes";

export default function PropertyTableView({
  properties,
}: {
  properties?: SharedProperty[] | null;
}) {
  const avatars = [
    {
      src: "https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-3.png",
      fallback: "OS",
      name: "Olivia Sparks",
    },
    {
      src: "https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-6.png",
      fallback: "HL",
      name: "Howard Lloyd",
    },
    {
      src: "https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-5.png",
      fallback: "HR",
      name: "Hallie Richards",
    },
    {
      src: "https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-16.png",
      fallback: "JW",
      name: "Jenny Wilson",
    },
  ];
  return (
    <div className="w-full">
      <Table>
        <TableHeader className="bg-card">
          <TableRow>
            <TableHead className="w-[300px]">Address</TableHead>
            <TableHead>Deal Type</TableHead>
            <TableHead>Beds</TableHead>
            <TableHead>Beds</TableHead>
            <TableHead>Aras (sqft)</TableHead>
            <TableHead>Shared with</TableHead>
            <TableHead>Listing Price</TableHead>
            <TableHead>Share Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {properties?.map((property, index) => (
            <TableRow key={index}>
              <PropertyBaseTableCell
                location={property.property.location}
                status={"Draft"}
                dealType={property.property.dealType}
                beds={property.property.bathrooms}
                baths={property.property.bedrooms}
                sqft={property.property.propertySize}
                img={
                  property.property.images?.length
                    ? property.property.images[0].s3_key
                    : undefined
                }
              />
              <TableCell>
                <div className="flex -space-x-2">
                  {avatars.map((avatar, index) => (
                    <Avatar key={index} className="ring-background ring-2">
                      <AvatarImage src={avatar.src} alt={avatar.name} />
                      <AvatarFallback className="text-xs">
                        {avatar.fallback}
                      </AvatarFallback>
                    </Avatar>
                  ))}
                </div>
              </TableCell>
              <TableCell>
                <span>$250,000</span>
              </TableCell>
              <TableCell>
                <div className="flex items-center justify-between">
                  <span>2023-10-01</span>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost">
                        <MoreVertical />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <Link to={`/users`}>View Property</Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Link to={`/users/edit`}>Edit Property</Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
