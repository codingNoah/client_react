import { ExpertiseBadge } from "@/components/shared/ExpertiseBadge";
import { UserCard } from "@/components/shared/UserCard";
import { Button } from "@/components/ui/button";
import { ChevronDown, Lock, Plus } from "lucide-react";

export function JVUsers() {
  return (
    <div className="flex flex-col gap-4 rounded-lg border p-4">
      <div className="flex items-center justify-between gap-4">
        <div className="text-foreground flex items-center gap-2 text-lg font-semibold tracking-tight">
          <span>JV Partners</span>
          <ChevronDown className="text-muted-foreground h-4 w-4" />
          <Lock className="text-muted-foreground h-4 w-4" />
        </div>
        <Button size="sm" className="gap-1 px-4">
          <span>Add</span>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      <div className="flex flex-col gap-4">
        {/* Partner Row */}
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            className="bg-muted/40 flex items-center gap-4 rounded-lg border px-5 py-4"
            key={index}
          >
            <UserCard
              name="Robert Fox"
              location="New York, NY"
              profilePicture="/src/assets/profile-1.jpg"
              size="sm"
            />
            <div className="flex flex-1 items-center justify-end gap-8">
              <ExpertiseBadge
                expertise="disposition"
                className="px-4 py-1 text-xs font-medium"
              />
              <div className="flex flex-col items-end gap-1">
                <span className="text-xl leading-none font-semibold tracking-tight">
                  50 %
                </span>
                <span className="text-muted-foreground text-xs">JV Split</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
