import { AspectRatio } from "@/components/ui/aspect-ratio";
import { TableCell } from "@/components/ui/table";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { PropertyImage } from "@/components/shared/PropertyImage";
import S3Image from "@/components/shared/S3Image";
type PropertyBaseTableCellProps = {
  location?: string;
  status?: string;
  dealType?: string;
  beds?: string | number;
  baths?: string | number;
  sqft?: string | number;
  img?: string;
};
export default function PropertyBaseTableCell({
  location,
  status,
  dealType,
  beds,
  baths,
  sqft,
  img,
}: PropertyBaseTableCellProps) {
  return (
    <>
      <TableCell className="w-[24%]">
        <div className="flex h-20 items-center gap-4">
          <div className="w-20">
            <AspectRatio ratio={16 / 9} className="w-full">
              <S3Image s3Key={img} variant="property" />
            </AspectRatio>
          </div>
          <div className="flex gap-2">
            <span>{location}</span>
            <div>
              <Badge className="bg-accent text-accent-foreground">
                {status}
              </Badge>
            </div>
          </div>
        </div>
      </TableCell>
      <TableCell>
        <span>{dealType}</span>
      </TableCell>
      <TableCell>
        <span>{beds}</span>
      </TableCell>
      <TableCell>
        <span>{baths}</span>
      </TableCell>
      <TableCell>
        <span>{sqft}</span>
      </TableCell>
    </>
  );
}
