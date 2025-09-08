import { ExpertiseBadge } from "@/components/shared/ExpertiseBadge";
import { UserCard } from "@/components/shared/UserCard";
import { Button } from "@/components/ui/button";
import { ChevronDown, Lock, Plus } from "lucide-react";

// Simple mock list (could be replaced with props later)
const JV_PARTNERS = Array.from({ length: 3 }).map((_, i) => ({
  id: i,
  name: "Robert Fox",
  location: "New York, NY",
  profilePicture: "/src/assets/profile-1.jpg",
  split: 50,
  expertise: "disposition" as const,
}));

export function JVUsers() {
  return (
    <div className="flex flex-col gap-4 rounded-lg border p-3 sm:p-4">
      {/* Header */}
      <div className="flex flex-col-reverse items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-foreground flex items-center gap-2 text-base font-semibold tracking-tight sm:text-lg">
          <span>JV Partners</span>
          <ChevronDown className="text-muted-foreground h-4 w-4" />
          <Lock className="text-muted-foreground h-4 w-4" />
        </div>
        <Button
          size="sm"
          className="gap-1 self-end px-3 text-xs sm:self-auto sm:px-4 sm:text-sm"
        >
          <span>Add</span>
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Partners List */}
      <div className="flex flex-col gap-3 sm:gap-4">
        {JV_PARTNERS.map((partner) => (
          <div
            key={partner.id}
            className="bg-muted/40 flex flex-col gap-4 rounded-lg border px-4 py-4 sm:flex-row sm:items-center sm:gap-5 sm:px-5"
          >
            {/* Left / Top: User */}
            <div className="flex items-center gap-4">
              <UserCard
                name={partner.name}
                location={partner.location}
                profilePicture={partner.profilePicture}
                size="sm"
              />
            </div>

            {/* Right / Bottom: Meta */}
            <div className="flex flex-1 flex-wrap items-start justify-between gap-4 sm:items-center sm:justify-end sm:gap-8">
              <ExpertiseBadge
                expertise={partner.expertise}
                className="px-3 py-1 text-[10px] font-medium sm:px-4 sm:text-xs"
              />
              <div className="flex flex-col items-start gap-1 sm:items-end">
                <span className="text-lg leading-none font-semibold tracking-tight sm:text-xl">
                  {partner.split} %
                </span>
                <span className="text-muted-foreground text-[10px] sm:text-xs">
                  JV Split
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
