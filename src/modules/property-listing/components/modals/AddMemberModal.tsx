import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { EnhancedInput } from "@/components/shared/EnhancedInput";
import { UserCard } from "@/components/shared/UserCard";
import { ExpertiseBadge } from "@/components/shared/ExpertiseBadge";
import { Separator } from "@/components/ui/separator";
import { X, Search, User } from "lucide-react";
import { cn } from "@/lib/utils";

// NOTE: This is a static design demo (no interactive state). Replace placeholders with real data / hooks later.
export default function AddMemberModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  // Demo data (static)
  const selectedUsers = [
    {
      id: "u1",
      name: "Abraham Fisher",
      location: "Lansing, MI",
      expertise: "acquisition",
    },
  ];
  const networkResults = [
    {
      id: "u1",
      name: "Abraham Fisher",
      location: "Lansing, MI",
      connection: "1st",
      expertise: "acquisition",
      selected: true,
    },
    {
      id: "u2",
      name: "Mike Fisher",
      location: "Lansing, MI",
      connection: "1st",
      expertise: "lender",
      selected: false,
    },
  ];
  const directoryResults = [
    {
      id: "u2",
      name: "Jane Males",
      location: "Dallas, TX",
      connection: "2nd",
      expertise: "disposition",
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl min-w-[40vw] gap-0 p-0 [&>button]:hidden">
        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle className="text-xl font-semibold">
            Add Members
          </DialogTitle>
          <DialogClose asChild>
            <button
              aria-label="Close"
              className="text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring absolute top-4 right-4 rounded-full p-2 transition-colors focus-visible:ring-2 focus-visible:outline-none"
            >
              <X className="h-4 w-4" />
            </button>
          </DialogClose>
        </DialogHeader>

        <div className="flex max-h-[70vh] flex-col gap-4 overflow-y-auto px-6 py-2">
          {/* Search */}
          <EnhancedInput
            placeholder="Search for Member"
            leftElement={<User className="h-6 w-6" />}
            showLeftSeparator
            rightElement={<Search className="h-6 w-6" />}
            containerClassName="h-14 "
          />

          {/* Selected Chip List (shows when there are selected users) */}
          {selectedUsers.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {selectedUsers.map((u) => (
                <div
                  key={u.id}
                  className="bg-muted text-foreground inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm"
                >
                  <span className="font-medium">{u.name}</span>
                  <button
                    aria-label="Remove"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Results Sections */}
          <div className="space-y-4">
            {/* My Network */}
            <div className="space-y-3">
              <h4 className="text-muted-foreground text-sm font-semibold tracking-wide">
                My Network
              </h4>
              {networkResults.map((u) => (
                <div
                  key={u.id}
                  className={cn(
                    "bg-background relative flex items-center justify-between gap-4 rounded-xl border-2 px-4 py-3 transition-colors",
                    { "border-primary focus-visible:ring-ring": u.selected },
                  )}
                >
                  <div className="flex items-center gap-4">
                    <UserCard
                      name={u.name}
                      location={u.location}
                      connection={u.connection}
                      enableHover={false}
                      size="sm"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <ExpertiseBadge expertise={u.expertise} />
                  </div>
                </div>
              ))}
            </div>

            <Separator />

            {/* Directory */}
            <div className="space-y-3">
              <h4 className="text-muted-foreground text-sm font-semibold tracking-wide">
                Directory
              </h4>
              {directoryResults.map((u) => (
                <div
                  key={u.id}
                  className="bg-background hover:border-primary/40 flex items-center justify-between gap-4 rounded-xl border px-4 py-3 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <UserCard
                      name={u.name}
                      location={u.location}
                      connection={u.connection}
                      enableHover={false}
                      size="sm"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <ExpertiseBadge expertise={u.expertise} />
                    <Button variant="outline" size="sm">
                      Add to Network
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter className="flex items-center justify-end gap-3 px-6 pt-4 pb-6">
          <Button variant="outline" disabled>
            Cancel
          </Button>
          <Button>Add</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
