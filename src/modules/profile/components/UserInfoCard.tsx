import S3Image from "@/components/shared/S3Image";
import { UserCard } from "@/components/shared/UserCard";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, UserPlus2 } from "lucide-react";

type Stat = {
  value: number | string;
  label: string;
};

type UserInfoCardProps = {
  bannerUrl: string;
  avatarUrl: string;
  name?: string;
  location?: string;
  stats: Stat[];
  isOwner?: boolean; // To switch between Message and More button styles
  connectionStatus?: string;
  showSpecialIcon?: boolean; // To show the icon next to the name
};

export default function UserInfoCard({
  bannerUrl,
  avatarUrl,
  name,
  location,
  stats,
  isOwner = true,
  connectionStatus,
}: UserInfoCardProps) {
  const MoreButton = () => (
    <Button variant="outline" className="flex-shrink-0">
      More
    </Button>
  );

  const connectionStatusButton = ({ status }: { status?: string }) => {
    if (status?.includes("accepted")) {
      return <Button variant="outline">Message</Button>;
    }
    if (status?.includes("pending")) {
      return (
        <Button variant="outline" disabled>
          Pending
        </Button>
      );
    }
    return (
      <Button variant="outline">
        <UserPlus2 className="mr-2" />
        Connect
      </Button>
    );
  };
  return (
    <Card className="rounded-lg border-none p-4 shadow-none">
      <div className="relative">
        <S3Image
          s3Key={bannerUrl}
          alt={`${name}'s banner`}
          variant="banner"
          className="h-28 w-full rounded-t-lg object-cover"
        />
      </div>
      <CardContent className="p-0">
        <UserCard
          name={name || "N/A"}
          connection="1st"
          location={location || "N/A"}
          profilePicture={avatarUrl}
        />

        <div className="mt-6 flex justify-around border-t border-b py-4 text-center">
          {stats.map((stat) => (
            <div key={stat.label}>
              <p className="text-sm">{stat.value}</p>
              <p className="text-muted-foreground text-sm">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-center gap-3">
          {isOwner ? (
            <>
              <MoreButton />
            </>
          ) : (
            <>
              {connectionStatusButton({ status: connectionStatus })}
              <MoreButton />
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
