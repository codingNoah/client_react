import { AspectRatio } from "@/components/ui/aspect-ratio";
import { TableCell } from "@/components/ui/table";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export default function PropertyBaseTableCell() {
  return (
    <>
      <TableCell className="w-[24%]">
        <div className="flex h-20 items-center gap-4">
          <div className="w-20">
            <AspectRatio ratio={16 / 9} className="w-full">
              <Avatar className="h-full w-full rounded-lg">
                <AvatarImage
                  src="https://placeholders.io/400/300/modern+home?style=photographic&seed=42"
                  className="h-full w-full object-cover"
                />
                <AvatarFallback className="bg-gray-200">
                  <img
                    src="https://i.pravatar.cc/150?u=a042581f4e29026704d"
                    alt="No Image"
                    className="h-full w-full object-cover"
                  />
                </AvatarFallback>
              </Avatar>
            </AspectRatio>
          </div>
          <div className="flex gap-2">
            <span>123 Main St, City, State</span>
            <div>
              <Badge className="bg-accent text-accent-foreground">Draft</Badge>
            </div>
          </div>
        </div>
      </TableCell>
      <TableCell>
        <span>Cash</span>
      </TableCell>
      <TableCell>
        <span>2</span>
      </TableCell>
      <TableCell>
        <span>2</span>
      </TableCell>
      <TableCell>
        <span>2891</span>
      </TableCell>
    </>
  );
}
