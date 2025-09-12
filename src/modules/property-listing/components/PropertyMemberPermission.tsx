import { useState, useCallback, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Handshake, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type {
  PermissionItem,
  SharedPropertyUsers,
} from "@/redux/api/property/propertyTypes";
import {
  useAddUserToDealMutation,
  useDeleteSharedUserPropertyMutation,
  useGetPropertyUsersPermissionsQuery,
  useUpdateUserPropertyPermissionMutation,
} from "@/redux/api/property/propertyApi";

// Permission keys represented in table columns (order matters for rendering)
const PERMISSION_KEYS = [
  { value: "property:View", name: "View" },
  { value: "property:Edit", name: "Edit" },
  { value: "property:Delete", name: "Delete" },
  { value: "property:ViewAddressRequest", name: "View Address Request" },
  { value: "property:AcceptAddressRequest", name: "Accept Address Request" },
  { value: "property:ViewOffers", name: "View Offers" },
  { value: "property:AcceptOffers", name: "Accept Offers" },
  { value: "property:AddUserToDeal", name: "Add User To Deal" },
  { value: "property:CreateThread", name: "Create Thread" },
  { value: "property:ViewThreads", name: "View Thread" },
  { value: "property:ManagePermissions", name: "Manage Permission" },
] as const;

// type PermissionKey = (typeof PERMISSION_KEYS)[number];

interface MemberPermission {
  id: string;
  name: string;
  avatar?: string;
  permissions: Record<string, boolean>;
}

interface PropertyMemberPermissionProps {
  onCancel?: () => void;
  onSave?: (data: MemberPermission[]) => void;
  className?: string;
  propertyID: string;
  ownerID: string;
}

// Example seed data (would normally come from API)
const INITIAL_MEMBERS: MemberPermission[] = [
  {
    id: "1",
    name: "James Phillips",
    avatar: "https://i.pravatar.cc/80?img=11",
    permissions: {
      view: true,
      edit: false,
      messages: true,
      addressRequest: false,
      offers: false,
      invite: false,
      admin: false,
      publisher: false,
    },
  },
  {
    id: "2",
    name: "Andrew Chapman",
    avatar: "https://i.pravatar.cc/80?img=12",
    permissions: {
      view: true,
      edit: true,
      messages: false,
      addressRequest: false,
      offers: false,
      invite: false,
      admin: false,
      publisher: false,
    },
  },
  {
    id: "3",
    name: "Juan Attwood",
    avatar: "https://i.pravatar.cc/80?img=13",
    permissions: {
      view: true,
      edit: false,
      messages: false,
      addressRequest: false,
      offers: false,
      invite: false,
      admin: false,
      publisher: false,
    },
  },
  {
    id: "4",
    name: "Robbie Fleming",
    avatar: "https://i.pravatar.cc/80?img=14",
    permissions: {
      view: true,
      edit: false,
      messages: true,
      addressRequest: false,
      offers: false,
      invite: false,
      admin: false,
      publisher: false,
    },
  },
];

type PermissionKey =
  | "property:View"
  | "property:Edit"
  | "property:Delete"
  | "property:ViewAddressRequest"
  | "property:AcceptAddressRequest"
  | "property:ViewOffers"
  | "property:AcceptOffers"
  | "property:AddUserToDeal"
  | "property:CreateThread"
  | "property:ViewThreads"
  | "property:ManagePermissions";

type Actions = Record<PermissionKey, boolean>;

export function PropertyMemberPermission({
  onCancel,
  onSave,
  className,
  propertyID,
  ownerID,
}: PropertyMemberPermissionProps) {
  console.log(propertyID, ownerID);
  const [members, setMembers] = useState<SharedPropertyUsers[]>([]);
  const [saving, setSaving] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState<PermissionItem | null>(
    null,
  );
  const [sharedPropertyUsers, setSharedPropertyUsers] =
    useState<PermissionItem[]>();

  const isMobile = useMediaQuery("(max-width: 1024px)");

  const [deleteSharedPropertyUser, { isLoading }] =
    useDeleteSharedUserPropertyMutation();
  const [updateUserPermission, { addUserToDealData }] =
    useUpdateUserPropertyPermissionMutation();

  const {
    data: _sharedPropertyUsers,
    isFetching: isPropertyUsersPermissionFetching,
    isLoading: isPropertyUsersPermissionLoading,
  } = useGetPropertyUsersPermissionsQuery(propertyID || "");
  const propertyUsersPermissionLoading =
    isPropertyUsersPermissionFetching || isPropertyUsersPermissionLoading;
  console.log(sharedPropertyUsers, propertyID, "here");
  const togglePermission = useCallback(
    (memberId: string, key: PermissionKey) => {
      setMembers((prev) => {
        const member = prev.find((m) => m.id === memberId);
        if (!member) return prev;

        if (key === "view") {
          if (member.permissions.view) {
            // open confirm removal dialog instead of unchecking
            setMemberToRemove(member);
            return prev;
          }
          // enforce view true if somehow false
          return prev.map((m) =>
            m.id === memberId
              ? { ...m, permissions: { ...m.permissions, view: true } }
              : m,
          );
        }

        const isChecked = member.permissions[key];
        if (!isChecked) {
          // enabling: cascade enable all previous permissions including this
          const idx = PERMISSION_KEYS.indexOf(key);
          return prev.map((m) => {
            if (m.id !== memberId) return m;
            const newPerms = { ...m.permissions };
            for (let i = 0; i <= idx; i++) newPerms[PERMISSION_KEYS[i]] = true;
            return { ...m, permissions: newPerms };
          });
        }
        // disabling: only this permission
        return prev.map((m) =>
          m.id === memberId
            ? { ...m, permissions: { ...m.permissions, [key]: false } }
            : m,
        );
      });
    },
    [],
  );

  const removeMember = useCallback(
    async (userID: string, propertyID: string) => {
      console.log("running..");

      // setMembers((prev) => prev.filter((m) => m.userID !== userID));
      await deleteSharedPropertyUser({ userID, propertyID });
      setMemberToRemove(null);
    },
    [],
  );

  const confirmRemove = useCallback(async () => {
    if (memberToRemove)
      await removeMember(
        memberToRemove?.PrincipalId,
        memberToRemove?.ResourceId,
      );
  }, [memberToRemove, removeMember]);

  const handleSave = async () => {
    const results = await Promise.allSettled(
      (sharedPropertyUsers ?? []).map(
        (permission) => updateUserPermission(permission), // <--  ensures it's a real Promise
      ),
    );

    results.forEach((res, i) => {
      if (res.status === "fulfilled") {
        console.log("✅ Success:", res.value);
      } else {
        console.error("❌ Failed:", res.reason);
      }
    });

    // setSaving(true);
    // try {
    //   // Placeholder for API call
    //   await new Promise((r) => setTimeout(r, 600));
    //   console.log(
    //     "Updated member permissions:",
    //     members.map((m) => ({
    //       id: m.id,
    //       name: m.name,
    //       permissions: m.permissions,
    //     })),
    //   );
    //   onSave?.(members);
    // } finally {
    //   setSaving(false);
    // }
  };

  const DesktopView = (
    <div className="bg-muted/10 supports-[backdrop-filter]:bg-background/60 rounded-xl border backdrop-blur">
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow className="hover:bg-transparent">
            <TableHead className="p-0 align-bottom text-sm font-medium">
              <div className="relative h-48 px-2">
                <span className="absolute bottom-1 left-5 origin-bottom-left -rotate-90 leading-none whitespace-nowrap">
                  Name
                </span>
              </div>
            </TableHead>
            {PERMISSION_KEYS.map((k) => (
              <TableHead
                key={k.value}
                className="p-0 align-bottom text-sm font-medium"
              >
                <div className="relative h-48 px-2">
                  <span className="absolute bottom-1 left-5 origin-bottom-left -rotate-90 leading-none whitespace-nowrap">
                    {k.name}
                  </span>
                </div>
              </TableHead>
            ))}
            <TableHead className="w-0 p-0" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {propertyUsersPermissionLoading && (
            <TableRow className="text-sm">
              <TableCell colSpan={10}> Loading </TableCell>
            </TableRow>
          )}
          {!propertyUsersPermissionLoading &&
            sharedPropertyUsers?.length === 0 && <>No Data</>}
          {!propertyUsersPermissionLoading &&
            sharedPropertyUsers?.map((member) => (
              <TableRow key={member.PrincipalId} className="text-sm">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="size-11">
                      {member.principal.name && (
                        <AvatarImage
                          src={member?.avatar}
                          alt={member.principal.name}
                        />
                      )}
                      <AvatarFallback className="text-xs font-medium">
                        {initials(member.principal.name ?? "")}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="leading-tight font-medium">
                        {member.principal.name}
                      </span>
                    </div>
                  </div>
                </TableCell>
                {PERMISSION_KEYS.map((key) => (
                  <TableCell key={key.value} className="text-center">
                    <Checkbox
                      checked={member?.Actions.includes(key.value)}
                      onCheckedChange={(checked) => {
                        const index = sharedPropertyUsers?.findIndex(
                          (p) => p.PrincipalId === member.PrincipalId,
                        );
                        console.log(index);

                        let _member = sharedPropertyUsers[index];
                        let updatedActions = _member.Actions?.filter((a) => {
                          console.log(a, key.value);
                          return a !== key.value;
                        });
                        console.log(updatedActions);

                        if (checked) {
                          updatedActions = [key.value, ...updatedActions];
                        }
                        _member.Actions = updatedActions;
                        _member = {
                          ..._member,
                          Actions: updatedActions,
                          // actions: updatedActions,
                        };
                        setSharedPropertyUsers([
                          ...sharedPropertyUsers?.slice(0, index),
                          _member,
                          ...sharedPropertyUsers?.slice(
                            index + 1,
                            sharedPropertyUsers?.length,
                          ),
                        ]);
                        console.log(updatedActions);
                        // PrincipalId
                        const updatedPermissions = [];
                        // setSharedPropertyUsers
                        // togglePermission(member.principal.id, key)
                      }}
                      aria-label={`${member.principal.name} ${key.name} permission`}
                      className="data-[state=checked]:bg-primary data-[state=checked]:border-primary mx-auto"
                    />
                  </TableCell>
                ))}
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="hover:bg-accent size-8 rounded-full"
                        aria-label="More actions"
                      >
                        <MoreHorizontal className="size-5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      <DropdownMenuItem
                        onSelect={(e) => {
                          e.preventDefault();
                          setMemberToRemove(member);
                          console.log("Member", member);
                        }}
                        variant="destructive"
                      >
                        Remove collaborator
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
        </TableBody>
      </Table>
    </div>
  );

  const MobileView = (
    <div className="space-y-2">
      {sharedPropertyUsers?.data?.map((member) => (
        <MobileMemberItem
          key={member.PrincipalId}
          member={member}
          togglePermission={togglePermission}
          requestRemove={(m) => setMemberToRemove(m)}
        />
      ))}
    </div>
  );

  console.log("sharedPropertyUsers", sharedPropertyUsers);
  useEffect(() => {
    if (_sharedPropertyUsers) {
      setSharedPropertyUsers(_sharedPropertyUsers?.data || []);
    }
  }, [_sharedPropertyUsers]);

  return (
    <div
      className={cn("mx-auto flex h-full w-full max-w-6xl flex-col", className)}
    >
      {/* Header */}
      <div className="mb-4 flex items-center gap-4">
        <div className="flex items-center gap-3">
          {/* Icon placeholder could be replaced with app specific icon */}
          <div className="bg-muted flex size-10 items-center justify-center rounded-md">
            <Handshake className="text-primary size-5" />
          </div>
          <h2 className="text-2xl font-semibold tracking-tight">
            Manage Permissions
          </h2>
        </div>
      </div>
      <ScrollArea className="max-h-[70dvh]">
        {isMobile ? MobileView : DesktopView}
      </ScrollArea>

      {/* Footer actions */}
      <div className="mt-8 flex flex-col justify-end gap-3 sm:flex-row">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="min-w-32"
        >
          Cancel
        </Button>
        <Button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="min-w-32"
        >
          {saving ? "Saving..." : "Save"}
        </Button>
      </div>
      <AlertDialog
        open={!!memberToRemove}
        onOpenChange={(open) => !open && setMemberToRemove(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove collaborator</AlertDialogTitle>
            <AlertDialogDescription>
              {memberToRemove
                ? `Are you sure you want to remove ${memberToRemove?.name} from this deal? This action cannot be undone.`
                : "Are you sure you want to remove this collaborator?"}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => confirmRemove()}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

interface MobileMemberItemProps {
  member: PermissionItem;
  togglePermission: (memberId: string, key: PermissionKey) => void;
  requestRemove: (member: MemberPermission) => void;
}

function MobileMemberItem({
  member,
  togglePermission,
  requestRemove,
}: MobileMemberItemProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Collapsible
      open={isOpen}
      onOpenChange={setIsOpen}
      className="bg-muted/10 rounded-xl border p-4 backdrop-blur"
    >
      <div className="flex items-center justify-between">
        <CollapsibleTrigger className="flex flex-1 items-center gap-3 text-left">
          <ChevronRight
            className={cn(
              "h-5 w-5 transform transition-transform duration-300",
              isOpen ? "rotate-90" : "",
            )}
          />
          <Avatar className="size-11">
            {member?.avatar && (
              <AvatarImage src={member?.avatar} alt={member.principal.name} />
            )}
            <AvatarFallback className="text-xs font-medium">
              {initials(member.principal.name ?? "")}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="leading-tight font-medium">
              {member.principal.name}
            </span>
          </div>
        </CollapsibleTrigger>
        <div className="flex items-center">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="hover:bg-accent size-8 rounded-full"
                aria-label="More actions"
              >
                <MoreHorizontal className="size-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem
                onSelect={(e) => {
                  e.preventDefault();
                  requestRemove(member);
                }}
                variant="destructive"
              >
                Remove collaborator
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <CollapsibleContent className="data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down overflow-hidden">
        <div className="border-border/50 mt-4 grid grid-cols-2 gap-x-10 gap-y-3 border-t pt-4">
          {PERMISSION_KEYS.map((key) => (
            <div key={key} className="flex items-center justify-between">
              <label
                htmlFor={`perm-${member.principal.id}-${key}`}
                className="text-sm"
              >
                {labelForPermission(key)}
              </label>
              <Checkbox
                id={`perm-${member.id}-${key}`}
                checked={""}
                onCheckedChange={() =>
                  togglePermission(member.principal.id, key)
                }
                aria-label={`${member.principal.name} ${key} permission`}
                className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
              />
            </div>
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

/* Helpers */
function labelForPermission(key: PermissionKey) {
  // | "property:View"
  // | "property:Edit"
  // | "property:Delete"
  // | "property:ViewAddressRequest"
  // | "property:AcceptAddressRequest"
  // | "property:ViewOffers"
  // | "property:AcceptOffers"
  // | "property:AddUserToDeal"
  // | "property:CreateThread"
  // | "property:ViewThreads"
  // | "property:ManagePermissions";

  switch (key) {
    case "property:View":
      return "View";
    case "property:Edit":
      return "Edit";
    case "messages":
      return "Messages";
    case "addressRequest":
      return (
        <span className="inline-block leading-tight text-nowrap">
          Address Request
        </span>
      );
    case "offers":
      return "Offers";
    case "invite":
      return "Invite";
    case "admin":
      return "Admin";
    case "publisher":
      return "Publisher";
    default:
      return key;
  }
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

// (No extra exports)
export default PropertyMemberPermission;
