import { UserCard } from "@/components/shared/UserCard";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Mail } from "lucide-react";

type Stat = {
  value: number | string;
  label: string;
};

type UserInfoCardProps = {
  bannerUrl: string;
  avatarUrl: string;
  name: string;
  location: string;
  stats: Stat[];
  isPrimaryCtaMessage?: boolean; // To switch between Message and More button styles
  showSpecialIcon?: boolean; // To show the icon next to the name
};

export default function UserInfoCard({
  bannerUrl,
  avatarUrl,
  name,
  location,
  stats,
  isPrimaryCtaMessage = true,
}: UserInfoCardProps) {
  return (
    <Card className="rounded-lg border-none p-4 shadow-none">
      <div className="relative">
        <img
          src={bannerUrl}
          alt={`${name}'s banner`}
          className="h-28 w-full rounded-t-lg object-cover"
        />
      </div>
      <CardContent className="p-0">
        <UserCard
          name={name}
          connection="1st"
          location={location}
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

        <div className="mt-6 flex gap-3">
          {isPrimaryCtaMessage ? (
            <>
              <Button className="flex-1" variant="outline">
                <Mail className="mr-2 h-4 w-4" />
                Message
              </Button>
              <Button variant="outline" className="flex-shrink-0">
                More
              </Button>
            </>
          ) : (
            <Button variant="outline" className="w-full">
              More
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
