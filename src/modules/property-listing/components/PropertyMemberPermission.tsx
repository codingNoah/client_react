import { useState, useCallback } from "react";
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

// Permission keys represented in table columns (order matters for rendering)
const PERMISSION_KEYS = [
  "view",
  "edit",
  "messages",
  "addressRequest",
  "offers",
  "invite",
  "admin",
  "publisher",
] as const;

type PermissionKey = (typeof PERMISSION_KEYS)[number];

interface MemberPermission {
  id: string;
  name: string;
  avatar?: string;
  permissions: Record<PermissionKey, boolean>;
}

interface PropertyMemberPermissionProps {
  onCancel?: () => void;
  onSave?: (data: MemberPermission[]) => void;
  className?: string;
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

export function PropertyMemberPermission({
  onCancel,
  onSave,
  className,
}: PropertyMemberPermissionProps) {
  const [members, setMembers] = useState<MemberPermission[]>(INITIAL_MEMBERS);
  const [saving, setSaving] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState<MemberPermission | null>(
    null,
  );
  const isMobile = useMediaQuery("(max-width: 1024px)");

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

  const removeMember = useCallback((id: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
    setMemberToRemove(null);
  }, []);

  const confirmRemove = useCallback(() => {
    if (memberToRemove) removeMember(memberToRemove.id);
  }, [memberToRemove, removeMember]);

  const handleSave = async () => {
    setSaving(true);
    try {
      // Placeholder for API call
      await new Promise((r) => setTimeout(r, 600));
      console.log(
        "Updated member permissions:",
        members.map((m) => ({
          id: m.id,
          name: m.name,
          permissions: m.permissions,
        })),
      );
      onSave?.(members);
    } finally {
      setSaving(false);
    }
  };

  const DesktopView = (
    <div className="bg-muted/10 supports-[backdrop-filter]:bg-background/60 rounded-xl border backdrop-blur">
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-[320px] text-sm font-medium">
              Name
            </TableHead>
            {PERMISSION_KEYS.map((k) => (
              <TableHead key={k} className="text-center text-sm font-medium">
                {labelForPermission(k)}
              </TableHead>
            ))}
            <TableHead className="w-8" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map((member) => (
            <TableRow key={member.id} className="text-sm">
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar className="size-11">
                    {member.avatar && (
                      <AvatarImage src={member.avatar} alt={member.name} />
                    )}
                    <AvatarFallback className="text-xs font-medium">
                      {initials(member.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <span className="leading-tight font-medium">
                      {member.name}
                    </span>
                  </div>
                </div>
              </TableCell>
              {PERMISSION_KEYS.map((key) => (
                <TableCell key={key} className="text-center">
                  <Checkbox
                    checked={member.permissions[key]}
                    onCheckedChange={() => togglePermission(member.id, key)}
                    aria-label={`${member.name} ${key} permission`}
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
      {members.map((member) => (
        <MobileMemberItem
          key={member.id}
          member={member}
          togglePermission={togglePermission}
          requestRemove={(m) => setMemberToRemove(m)}
        />
      ))}
    </div>
  );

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
                ? `Are you sure you want to remove ${memberToRemove.name} from this deal? This action cannot be undone.`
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
  member: MemberPermission;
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
            {member.avatar && (
              <AvatarImage src={member.avatar} alt={member.name} />
            )}
            <AvatarFallback className="text-xs font-medium">
              {initials(member.name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="leading-tight font-medium">{member.name}</span>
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
              <label htmlFor={`perm-${member.id}-${key}`} className="text-sm">
                {labelForPermission(key)}
              </label>
              <Checkbox
                id={`perm-${member.id}-${key}`}
                checked={member.permissions[key]}
                onCheckedChange={() => togglePermission(member.id, key)}
                aria-label={`${member.name} ${key} permission`}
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
  switch (key) {
    case "view":
      return "View";
    case "edit":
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
