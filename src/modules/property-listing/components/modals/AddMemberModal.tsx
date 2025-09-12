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
import { useState } from "react";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "@/redux/api/auth/userSlice";
import { useAddUserToDealMutation } from "@/redux/api/property/propertyApi";
import { useSearchMyConnectionsQuery } from "@/redux/api/user/goUserApi";
import { useUserSearchEngine } from "@/lib/user-search/useUserSearchEngine";
import { UserSearchInput } from "@/components/shared/user-search/UserSearchInput";
import { SelectedUsersChips } from "@/components/shared/user-search/SelectedUsersChips";
import { UserSearchResults } from "@/components/shared/user-search/UserSearchResults";
// removed unused experimental user-search imports

// NOTE: This is a static design demo (no interactive state). Replace placeholders with real data / hooks later.
export default function AddMemberModal({
  open,
  onOpenChange,
  propertyID,
  ownerID,
}: {
  open: boolean;
  propertyID: string;
  ownerID: string;
  onOpenChange: (open: boolean) => void;
}) {
  // Demo data (static)
  const [searchName, setSearchNameValue] = useState("");
  const user = useSelector(selectCurrentUser);

  // demo data removed
  const directoryResults = [
    {
      id: "u2",
      name: "Jane Males",
      location: "Dallas, TX",
      connection: "2nd",
      expertise: "disposition",
    },
  ];

  // debounced search not required currently

  // Shape of a connection user from API
  interface ConnectionUser {
    followeeId: string;
    name: string;
    city?: string;
    expertise?: string;
    selected?: boolean;
  }

  const {
    data: myConnections,
    isLoading, // only true on first load
    isFetching,
  } = useSearchMyConnectionsQuery(
    {
      name: searchName,
    },
    {
      skip: searchName.length <= 0,
    },
  );
  const loadingMyConnections = isLoading || isFetching;

  const [addUserToDeal, { isLoading: addUserToDealLoading }] =
    useAddUserToDealMutation();
  const [selectedUsers, setSelectedUsers] = useState<ConnectionUser[]>([]);
  const handleUserAdd = async () => {
    const results = await Promise.allSettled(
      engine.state.selected.map((user) =>
        addUserToDeal({
          propertyID,
          ownerID,
          userID: user.id,
        }),
      ),
    );

    results.forEach((res) => {
      console.log("✅ res:", res);
    });

    // Clear selection, reset search, and close modal
    setSelectedUsers([]);
    setSearchNameValue("");
    onOpenChange(false);
    // for(const user of selectedUsers){

    //   const res = await addUserToDeal({
    //     propertyID,
    //     ownerID,
    //     userID: user.followeeId,
    //   });
    //   console.log(res)
    //   console.log("--------------")
    // }
  };
  // then call it when needed:

  const engine = useUserSearchEngine({ defaultSource: "network" });

  console.log("engine", engine.state);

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
          {/* <EnhancedInput
            value={searchName}
            onChange={(e) => setSearchNameValue(e.target.value)}
            placeholder="Search for Member"
            leftElement={<User className="h-6 w-6" />}
            showLeftSeparator
            rightElement={<Search className="h-6 w-6" />}
            containerClassName="h-14 "
          /> */}
          <UserSearchInput engine={engine} />
          <SelectedUsersChips engine={engine} />

          {/* Selected Chip List (shows when there are selected users)
          {selectedUsers.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {selectedUsers.map((u) => (
                <div
                  key={u.followeeId}
                  className="bg-muted text-foreground inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm"
                >
                  <span className="font-medium">{u.name}</span>
                  <button
                    aria-label="Remove"
                    className="text-muted-foreground hover:text-foreground"
                    onClick={() => {
                      const updatedUsers = selectedUsers.filter(
                        (_u) => _u.followeeId !== u.followeeId,
                      );
                      setSelectedUsers(updatedUsers);
                    }}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )} */}

          {/* Results Sections */}
          <div className="space-y-4">
            {/* My Network */}
            <div className={`space-y-3`}>
              <h4 className="text-muted-foreground text-sm font-semibold tracking-wide">
                My Network
              </h4>

              <UserSearchResults engine={engine} />

              {/* {loadingMyConnections && <div>Loading...</div>}
              {!loadingMyConnections && myConnections?.data?.length === 0 && (
                <div className="text-center">No Data</div>
              )}

              {searchName &&
                !loadingMyConnections &&
                ((myConnections?.data || []) as ConnectionUser[])?.map((u) => (
                  <div
                    key={u.followeeId}
                    onClick={() => {
                      const exsists = selectedUsers.find(
                        (_u) => _u.followeeId === u.followeeId,
                      );
                      console.log("exsists", exsists);
                      if (exsists) {
                        const updatedUsers = selectedUsers.filter(
                          (_u) => _u.followeeId !== u.followeeId,
                        );
                        console.log("Here", updatedUsers, u.followeeId);
                        setSelectedUsers(updatedUsers);
                      } else {
                        setSelectedUsers([u, ...selectedUsers]);
                      }
                    }}
                    className={cn(
                      "bg-background relative flex items-center justify-between rounded-xl border-2 p-4 px-4 py-3 transition-colors",
                      {
                        "border-primary focus-visible:ring-ring": u.selected,
                      },
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <UserCard
                        name={u.name}
                        location={u.city}
                        connection={"u.connection"}
                        enableHover={false}
                        size="sm"
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <ExpertiseBadge expertise={u.expertise || ""} />
                    </div>
                  </div>
                ))} */}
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
          {!addUserToDealLoading ? (
            <Button onClick={handleUserAdd}>Add</Button>
          ) : (
            <Button>Loading...</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
