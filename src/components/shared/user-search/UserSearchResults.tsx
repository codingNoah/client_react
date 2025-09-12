import { Button } from "@/components/ui/button";
import { UserCard } from "@/components/shared/UserCard";
import { ExpertiseBadge } from "@/components/shared/ExpertiseBadge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { useUserSearchEngine } from "@/lib/user-search/useUserSearchEngine";

interface UserSearchResultsProps {
  engine: ReturnType<typeof useUserSearchEngine>;
  className?: string;
  contact?: boolean; // if true show "Add to Network" button
  heightClassName?: string; // allow custom height for ScrollArea
}

export function UserSearchResults({
  engine,
  className,
  contact = false,
  heightClassName = "h-[420px]",
}: UserSearchResultsProps) {
  const { users, status, error } = engine.state;

  if (status === "idle") {
    return (
      <div className={cn("text-muted-foreground text-sm", className)}>
        Type to search…
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className={cn("text-destructive text-sm", className)}>
        Error: {error || "Failed to load"}
        <Button
          variant="link"
          className="ml-2 px-0"
          onClick={() => engine.reload()}
        >
          Retry
        </Button>
      </div>
    );
  }

  console.log("users", users);

  return (
    <ScrollArea className={cn("", heightClassName, className)}>
      <div className="space-y-2">
        {users.map((u) => {
          const selected = engine.isSelected(u.id);
          return (
            <div
              key={u.id}
              onClick={() => engine.toggleSelect(u)}
              className={cn(
                "bg-background hover:border-primary/40 flex cursor-pointer items-center justify-between gap-4 rounded-lg border px-4 py-3 transition-colors",
                selected && "border-primary",
              )}
            >
              <div className="flex items-center gap-4">
                <UserCard
                  name={u.name}
                  location={u.location}
                  enableHover={false}
                  profilePicture={u.img}
                  size="sm"
                />
              </div>
              <div className="flex items-center gap-3">
                {u.expertise && <ExpertiseBadge expertise={u.expertise} />}
                {contact && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      // placeholder for future action
                    }}
                  >
                    Add to Network
                  </Button>
                )}
              </div>
            </div>
          );
        })}
        {status === "success" && users.length === 0 && (
          <div className="text-muted-foreground text-sm">No results</div>
        )}
      </div>
    </ScrollArea>
  );
}
