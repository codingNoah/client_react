import React from "react";
import { cn } from "@/lib/utils"; // utility
import { appToast } from "@/lib/appToast";
import {
  useGetConnectionStatusQuery,
  useSendConnectionRequestMutation,
  useUpdateConnectionStatusMutation,
} from "@/redux/api/user/userApi";
import { Button } from "@/components/ui/button";
import {
  UserPlus,
  Loader2,
  MessageSquare,
  Check,
  X,
  Clock,
} from "lucide-react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

/**
 * Simplified reusable connection + messaging action cluster for a target user.
 * Responsibilities (current scope):
 * - Fetch connection status via existing RTK query (user core by id returns { user, connection })
 * - Show appropriate action buttons based on server-provided connection.status + direction
 * - Expose minimal props for layout + visual variant + class overrides
 * - Handle sending / accepting / declining connection requests via mutation hooks (placeholders for now)
 * - Optionally hide messaging button even when connected via disableMessaging
 *
 * NOT in scope (can be added later if needed): render prop, custom labels/icons, manual state overrides, menu layout, size prop, callbacks.
 */

type UserConnectionProps = {
  targetUserId: string;
  /** visual style of buttons */
  variant?: "icon" | "text" | "icon-text";
  /** button arrangement */
  orientation?: "horizontal" | "vertical";
  /** hide messaging even if connected */
  disableMessaging?: boolean;
  /** wrapper class */
  className?: string;
  /** class applied to each button for easy override */
  buttonClassName?: string;
};

export const UserConnection: React.FC<UserConnectionProps> = ({
  targetUserId,
  variant = "icon-text",
  orientation = "horizontal",
  disableMessaging = false,
  className,
  buttonClassName,
}) => {
  const { data, isFetching, isError, error } = useGetConnectionStatusQuery({
    userId: targetUserId,
  });
  const connection = data?.data || null;
  // status comes as e.g. "accepted#1725460123123" -> take first segment
  const status = connection?.status?.split("#")[0];
  // direction comes as e.g. "incoming#accepted#1725460123123" -> first segment is perspective (incoming/outgoing)
  const directionKind = connection?.direction?.split("#")[0];
  const notFound = isError && (error as any)?.status === 404; // treat 404 as "no relationship yet"

  const [sendConnection, { isLoading: sending }] =
    useSendConnectionRequestMutation();
  const [updateConnectionStatus, { isLoading: updating }] =
    useUpdateConnectionStatusMutation();

  const btnVariant = "outline" as const; // base variant
  const msgVariant = "outline" as const; // keep outline for consistent primary styling
  const primaryBtnCls =
    "border-primary/40 text-primary hover:bg-primary/10 disabled:text-primary/50";

  const wrapCls = cn(
    "flex",
    orientation === "vertical" ? "flex-col gap-2" : "flex-row gap-2",
    className,
  );

  const loadingAny = sending || updating;

  // Invitation note dialog state
  const [inviteOpen, setInviteOpen] = React.useState(false);
  const [inviteStep, setInviteStep] = React.useState<"choice" | "compose">(
    "choice",
  );
  const [note, setNote] = React.useState("");

  const resetDialog = React.useCallback(() => {
    setInviteStep("choice");
    setNote("");
  }, []);

  const submitConnection = (message?: string) => {
    sendConnection({ followee_id: targetUserId, message })
      .unwrap()
      .then(() => {
        setInviteOpen(false);
        resetDialog();
      })
      .catch((e: any) =>
        appToast.error("Failed", {
          description: e?.data?.message || e.message,
        }),
      );
  };

  const handleSendWithoutNote = () => submitConnection();
  const handleSendWithNote = () => submitConnection(note.trim() || undefined);

  const handleAccept = () => {
    if (!connection || status !== "pending" || directionKind !== "incoming")
      return;
    updateConnectionStatus({ otherUserId: targetUserId, newStatus: "accepted" })
      .unwrap()
      .catch((e: any) =>
        appToast.error("Failed", {
          description: e?.data?.message || e.message,
        }),
      );
  };

  const handleDecline = () => {
    if (!connection || status !== "pending" || directionKind !== "incoming")
      return;
    updateConnectionStatus({ otherUserId: targetUserId, newStatus: "rejected" })
      .unwrap()
      .catch((e: any) =>
        appToast.error("Failed", {
          description: e?.data?.message || e.message,
        }),
      );
  };

  const handleMessage = () => {
    // Placeholder: integrate with real messaging open-thread function
    appToast.info("Open messaging", {
      description: `Open chat with user ${targetUserId}`,
    });
  };

  // Render helpers for lucide icons + text based on variant
  function render(label: string, Icon: React.ComponentType<any>) {
    if (variant === "icon") return <Icon className="size-4" />;
    if (variant === "text") return <span>{label}</span>;
    return (
      <span className="flex items-center gap-1">
        <Icon className="size-4" /> <span>{label}</span>
      </span>
    );
  }

  // Decide which buttons to show (clean implementation)
  let content: React.ReactNode;

  if (isFetching) {
    content = (
      <Button
        variant={btnVariant}
        size={variant === "icon" ? "icon" : "sm"}
        disabled
        className={buttonClassName}
        data-conn-state="loading"
      >
        <Loader2 className="size-4 animate-spin" />
        {variant !== "icon" && <span>Loading</span>}
      </Button>
    );
  } else if (isError && !notFound) {
    content = (
      <Button
        variant="destructive"
        size={variant === "icon" ? "icon" : "sm"}
        disabled
        className={buttonClassName}
        data-conn-state="error"
      >
        {variant === "icon" ? <X className="size-4" /> : <span>Error</span>}
      </Button>
    );
  } else if (notFound || !status) {
    // Not connected yet – show dialog trigger for optional note
    content = (
      <Dialog
        open={inviteOpen}
        onOpenChange={(o) => {
          setInviteOpen(o);
          if (!o) resetDialog();
        }}
      >
        <DialogTrigger asChild>
          <Button
            disabled={loadingAny}
            variant={btnVariant}
            size={variant === "icon" ? "icon" : "sm"}
            className={cn(primaryBtnCls, buttonClassName)}
            data-conn-state="none"
          >
            {render("Connect", UserPlus)}
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-xl" showCloseButton>
          {inviteStep === "choice" && (
            <>
              <DialogHeader className="gap-4">
                <DialogTitle>Add a note to your invitation?</DialogTitle>
                <DialogDescription className="text-base leading-relaxed">
                  Add a brief note to your invitation. A short, personalized
                  message increases the chances that{" "}
                  <span className="font-semibold">this user</span> will accept.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter className="mt-2 flex-row justify-end gap-3">
                <Button
                  variant="outline"
                  disabled={sending}
                  onClick={() => setInviteStep("compose")}
                  className="min-w-28"
                  data-invite-step="choice"
                >
                  Add a note
                </Button>
                <Button
                  onClick={handleSendWithoutNote}
                  disabled={sending}
                  className="min-w-40"
                  data-invite-step="choice"
                >
                  {sending && <Loader2 className="size-4 animate-spin" />}
                  {!sending && <span>Send without a note</span>}
                </Button>
              </DialogFooter>
            </>
          )}
          {inviteStep === "compose" && (
            <>
              <DialogHeader className="gap-4">
                <DialogTitle>Add a note to your invitation?</DialogTitle>
              </DialogHeader>
              <div>
                <Textarea
                  placeholder="Ex: We did business on..."
                  value={note}
                  autoFocus
                  onChange={(e) => setNote(e.target.value)}
                  className="mt-1"
                  maxLength={500}
                />
                <div className="text-muted-foreground mt-2 text-right text-xs">
                  {note.length}/500
                </div>
              </div>
              <DialogFooter className="mt-4 flex-row justify-end gap-3">
                <DialogClose asChild>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={sending}
                    onClick={() => {
                      setInviteOpen(false);
                      resetDialog();
                    }}
                    className="min-w-24"
                  >
                    Cancel
                  </Button>
                </DialogClose>
                <Button
                  onClick={handleSendWithNote}
                  disabled={sending || note.trim().length === 0}
                  className="min-w-24"
                >
                  {sending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    "Send"
                  )}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    );
  } else if (status === "pending") {
    if (directionKind === "incoming") {
      content = (
        <>
          <Button
            onClick={handleAccept}
            disabled={loadingAny}
            variant={btnVariant}
            size={variant === "icon" ? "icon" : "sm"}
            className={cn(primaryBtnCls, buttonClassName)}
            data-conn-state="incoming-pending"
          >
            {render("Accept", Check)}
          </Button>
          <Button
            onClick={handleDecline}
            disabled={loadingAny}
            variant="destructive"
            size={variant === "icon" ? "icon" : "sm"}
            className={buttonClassName}
            data-conn-state="incoming-pending"
          >
            {render("Decline", X)}
          </Button>
        </>
      );
    } else {
      // Outgoing pending
      content = (
        <Button
          variant={btnVariant}
          size={variant === "icon" ? "icon" : "sm"}
          disabled
          className={cn(primaryBtnCls, buttonClassName)}
          data-conn-state="outgoing-pending"
        >
          {render("Pending", Clock)}
        </Button>
      );
    }
  } else if (status === "accepted") {
    content = (
      <>
        {!disableMessaging && (
          <Button
            onClick={handleMessage}
            disabled={loadingAny}
            variant={msgVariant}
            size={variant === "icon" ? "icon" : "sm"}
            className={cn(primaryBtnCls, buttonClassName)}
            data-conn-state="connected"
          >
            {render("Message", MessageSquare)}
          </Button>
        )}
      </>
    );
  } else {
    content = (
      <span className="text-muted-foreground text-xs" data-conn-state="unknown">
        Unknown
      </span>
    );
  }

  return (
    <div
      className={wrapCls}
      data-orientation={orientation}
      data-variant={variant}
    >
      {content}
    </div>
  );
};

export default UserConnection;
