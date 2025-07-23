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
  isPrimaryCtaMessage = false,
}: UserInfoCardProps) {
  return (
    <Card className="mx-auto max-w-sm rounded-lg shadow-md">
      <div className="relative">
        <img
          src={bannerUrl}
          alt={`${name}'s banner`}
          className="h-28 w-full rounded-t-lg object-cover"
        />
        <div className="absolute -bottom-12 left-6">
          <Avatar className="border-border h-24 w-24 rounded-full border-4">
            <AvatarImage src={avatarUrl} alt={`${name}'s avatar`} />
            <AvatarFallback>{name.charAt(0)}</AvatarFallback>
          </Avatar>
        </div>
      </div>
      <CardContent className="px-6 pt-16 pb-6">
        <UserCard
          name={name}
          connection=""
          location={location}
          profilePicture={avatarUrl}
        />

        <div className="mt-6 flex justify-around border-t border-b py-4 text-center">
          {stats.map((stat) => (
            <div key={stat.label}>
              <p className="text-xl font-bold">{stat.value}</p>
              <p className="text-muted-foreground text-sm">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex gap-3">
          {isPrimaryCtaMessage ? (
            <>
              <Button className="flex-1">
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
