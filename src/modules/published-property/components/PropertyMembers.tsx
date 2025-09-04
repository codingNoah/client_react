import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { Plus, Lock } from "lucide-react";

export default function PropertyMembers() {
  return (
    <div className="flex flex-col gap-4 rounded-xl border p-6">
      <div className="text-foreground flex items-center gap-2 text-base font-semibold tracking-tight">
        <span>Shared with</span>
        <Lock className="text-muted-foreground h-4 w-4" />
      </div>
      <div className="flex items-center overflow-x-auto">
        {[
          "https://i.pravatar.cc/100?img=11",
          "https://i.pravatar.cc/100?img=12",
          "https://i.pravatar.cc/100?img=13",
          "https://i.pravatar.cc/100?img=14",
          "https://i.pravatar.cc/100?img=15",
          "https://i.pravatar.cc/100?img=16",
          "https://i.pravatar.cc/100?img=17",
          "https://i.pravatar.cc/100?img=18",
        ].map((src, i) => (
          <Avatar
            key={i}
            className={cn(
              "ring-background -ml-2 h-12 w-12 rounded-full ring-2",
              { "ml-0": i == 0 },
            )}
          >
            <AvatarImage src={src} />
            <AvatarFallback className="text-xs">U</AvatarFallback>
          </Avatar>
        ))}
        <button
          type="button"
          className="bg-muted/60 text-muted-foreground hover:text-foreground flex h-12 w-12 items-center justify-center rounded-full border border-dashed transition-colors"
          aria-label="Add user"
        >
          <Plus className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
}
