import { useUserSearchEngine } from "@/lib/user-search/useUserSearchEngine";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import S3Image from "../S3Image";

interface SelectedUsersChipsProps {
  engine: ReturnType<typeof useUserSearchEngine>;
  className?: string;
  showClearAll?: boolean;
}

export function SelectedUsersChips({
  engine,
  className,
  showClearAll = true,
}: SelectedUsersChipsProps) {
  const { selected } = engine.state;
  if (selected.length === 0) return null;
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {selected.map((u: any) => (
        <div
          key={u.id}
          className="bg-muted text-foreground inline-flex items-center gap-2 rounded-md border px-2 py-1 text-sm"
        >
          <S3Image
            variant="profile"
            s3Key={u.img}
            className="h-6 w-6 rounded object-cover"
            alt={u.name}
          />
          <span className="max-w-[140px] truncate font-medium capitalize">
            {u.name}
          </span>
          <Button
            aria-label="Remove"
            variant={"ghost"}
            className="text-muted-foreground hover:text-foreground"
            onClick={() => engine.removeUser(u.id)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ))}
      {showClearAll && selected.length > 1 && (
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2"
          onClick={() => engine.clearSelection()}
        >
          Clear All
        </Button>
      )}
    </div>
  );
}
