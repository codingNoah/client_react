import { Button } from "@/components/ui/button";
import { LoadingButton } from "@/components/shared/LoadingButton";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Textarea } from "@/components/ui/textarea";
import { Save, Expand, MoreVertical, Plus } from "lucide-react";
import { useState } from "react";
import { formatTime } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  useCreatePropertyNoteMutation,
  useGetPropertyNotesQuery,
  useUpdatePropertyNoteMutation,
} from "@/redux/api/property/propertyApi";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "@/redux/api/auth/userSlice";
import S3Image from "@/components/shared/S3Image";

interface Note {
  id: string;
  avatar: string;
  content: string;
  timestamp: number;
  author: string;
}

const now = new Date();
const nowMs = now.getTime();
const hoursAgo = (h: number) => nowMs - h * 60 * 60 * 1000;
const daysAgo = (d: number) => nowMs - d * 24 * 60 * 60 * 1000;
const daysSinceWeekday = (weekdayIndex: number) => {
  // 0 = Sunday ... 6 = Saturday
  const delta = (now.getDay() + 7 - weekdayIndex) % 7 || 7;
  return daysAgo(delta);
};

const mockNotes: Note[] = [
  {
    id: "1",
    avatar: "https://randomuser.me/api/portraits/men/32.jpg",
    content:
      "Spacious backyard, updated kitchen, and located in a quiet, family-friendly neighborhood. Good school district.",
    timestamp: hoursAgo(2),
    author: "test_user",
  },
  {
    id: "2",
    avatar: "https://randomuser.me/api/portraits/women/44.jpg",
    content:
      "This property offers great potential with its spacious layout and also prime location, though it could benefit from minor cosmetic updates to maximize value. The kitchen and bathrooms have been recently updated.",
    timestamp: hoursAgo(17),
    author: "other_user",
  },
  {
    id: "3",
    avatar: "https://randomuser.me/api/portraits/men/65.jpg",
    content: "Track all interactions with each seller or agent.",
    timestamp: daysAgo(1),
    author: "test_user",
  },
  {
    id: "4",
    avatar: "https://randomuser.me/api/portraits/women/12.jpg",
    content:
      "Exterior paint is peeling, and the roof may need inspection due to visible wear. Minor repairs in bathrooms.",
    timestamp: daysSinceWeekday(4) /* Thursday */,
    author: "other_user",
  },
  {
    id: "5",
    avatar: "https://randomuser.me/api/portraits/men/23.jpg",
    content: "Minor repairs in bathrooms",
    timestamp: daysSinceWeekday(1) /* Monday */,
    author: "other_user",
  },
  {
    id: "6",
    avatar: "https://randomuser.me/api/portraits/women/36.jpg",
    content:
      "The property appears to be in fair condition, with solid structure and decent curb appeal.",
    timestamp: new Date("7/12/2025").getTime(),
    author: "test_user",
  },
  {
    id: "7",
    avatar: "https://randomuser.me/api/portraits/men/41.jpg",
    content:
      "exterior needs some attention to improve curb appeal and marketability.",
    timestamp: new Date("6/21/2025").getTime(),
    author: "other_user",
  },
];

// timestamps are numeric now (ms since epoch)

interface NotesProps {
  mode?: "inline" | "modal";
  open?: boolean;
  propertyID?: string;
  onOpenChange?: (open: boolean) => void;
}

export function Notes({
  mode = "inline",
  open = false,
  onOpenChange,
  propertyID,
}: NotesProps) {
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [pendingNewId, setPendingNewId] = useState<string | null>(null);
  const [deleteNoteId, setDeleteNoteId] = useState<string | null>(null);
  const [notes, setNotes] = useState(() =>
    [...mockNotes].sort((a, b) => b.timestamp - a.timestamp),
  );

  const user = useSelector(selectCurrentUser);

  const {
    data: noteData,
    isFetching: noteFetching,
    isLoading: noteLoading,
  } = useGetPropertyNotesQuery(propertyID || "");
  const [createNote, { isLoading: createNoteLoading }] =
    useCreatePropertyNoteMutation();
  const [updateNote] = useUpdatePropertyNoteMutation();

  console.log("noteData", noteData);
  const isMobile = useIsMobile();
  const notesDataLoading = noteFetching || noteLoading;
  const startEditing = async (noteId: string, content: string) => {
    const resp = await updateNote({
      id: noteId,
      propertyID: propertyID ?? "",
      text: content,
    });
    console.log(resp);
  };

  const saveNote = async () => {
    const response = await createNote({
      text: noteContent,
      propertyID: propertyID ?? "",
    });
    console.log("response", response);
  };

  // Delete placeholder: wire an API mutation here when available
  const confirmDeleteNote = async () => {
    if (!deleteNoteId) return;
    // TODO: implement useDeletePropertyNoteMutation when backend is ready
    console.warn("Delete note requested for", deleteNoteId);
    setDeleteNoteId(null);
  };
  const cancelDeleteNote = () => setDeleteNoteId(null);

  const cancelEditing = () => {
    if (
      pendingNewId &&
      editingNoteId === pendingNewId &&
      editContent.trim() === ""
    ) {
      setNotes((prev) => prev.filter((n) => n.id !== pendingNewId));
      setPendingNewId(null);
    }
    setEditingNoteId(null);
    setEditContent("");
  };

  const handleModalToggle = (open: boolean) => {
    setIsModalOpen(open);
    onOpenChange?.(open);
    if (!open && pendingNewId) {
      const isEditingNew = editingNoteId === pendingNewId;
      const typed = editContent.trim();
      setNotes((prev) => {
        const pending = prev.find((n) => n.id === pendingNewId);
        if (
          pending &&
          pending.content.trim() === "" &&
          (!isEditingNew || typed === "")
        ) {
          return prev.filter((n) => n.id !== pendingNewId);
        }
        return prev;
      });
      setPendingNewId(null);
      setEditingNoteId(null);
      setEditContent("");
    }
  };

  const addNewNote = () => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const newNote: Note = {
      id,
      avatar: "https://randomuser.me/api/portraits/men/32.jpg",
      content: "",
      timestamp: Date.now(),
      author: "test_user",
    };
    setNotes((prev) => [newNote, ...prev]);
    setEditingNoteId(id);
    setEditContent("");
    setPendingNewId(id);
    handleModalToggle(true);
  };
  console.log("user", user);
  const renderNotesList = (isModal = false) => {
    const displayedNotes = isModal ? notes : notes.slice(0, 3);

    return (
      <div className="space-y-0">
        {!notesDataLoading && noteData?.data?.length === 0 && (
          <>No Note Found</>
        )}
        {notesDataLoading && (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="relative flex items-start gap-3 py-2">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
                <Skeleton className="h-3 w-12" />
              </div>
            ))}
          </div>
        )}
        {!notesDataLoading &&
          noteData?.data?.map((note, index) => (
            <div key={note.id}>
              <div className="relative flex items-start gap-3 py-2">
                {/* Avatar */}
                <div className="flex-shrink-0">
                  <S3Image
                    s3Key={note.user.img || ""}
                    alt="User avatar"
                    className="h-8 w-8 rounded-full object-cover"
                    variant="profile"
                  />
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  {editingNoteId === note.id ? (
                    <Textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="min-h-[60px] resize-none border-gray-300 bg-[#F0F7C399] text-sm leading-relaxed text-gray-700"
                      onKeyDown={(e) => {
                        if (e.key === "Escape") {
                          cancelEditing();
                        }
                      }}
                    />
                  ) : (
                    <p className="text-sm leading-relaxed text-gray-700">
                      {note.text}
                    </p>
                  )}
                </div>

                {/* Timestamp and Edit Button */}
                <div className="flex flex-shrink-0 items-start gap-2">
                  <span className="text-xs font-medium text-gray-500">
                    {formatTime(note.updatedAt || "")}
                  </span>

                  {note.user.id === user?.id && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-1 hover:bg-gray-200"
                        >
                          <MoreVertical className="h-4 w-4 text-gray-600" />
                          <span className="sr-only">More actions</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-40">
                        {editingNoteId === note.id ? (
                          <>
                            <DropdownMenuItem
                              onClick={async () => {
                                await startEditing(note.id, editContent);
                                setEditingNoteId(null);
                              }}
                            >
                              Save
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={cancelEditing}>
                              Cancel edit
                            </DropdownMenuItem>
                          </>
                        ) : (
                          <DropdownMenuItem
                            onClick={() => {
                              setEditingNoteId(note.id);
                              setEditContent(note.text);
                            }}
                          >
                            Edit
                          </DropdownMenuItem>
                        )}
                        {/* <DropdownMenuSeparator />
                        <DropdownMenuItem
                          variant="destructive"
                          onClick={() => setDeleteNoteId(note.id)}
                        >
                          Delete
                        </DropdownMenuItem> */}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </div>

              {/* Divider - don't show after last item */}
              {index < displayedNotes.length - 1 && (
                <div className="border-b border-gray-300" />
              )}
            </div>
          ))}
      </div>
    );
  };

  return (
    <>
      {/* Inline Notes - Always visible */}
      <div className="flex h-full max-h-[50vh] w-full flex-col rounded-[1.25rem] bg-[#F0F7C399] md:max-h-[60vh]">
        {/* Header */}
        <div className="mx-4 mt-4 flex-none border-b border-gray-200 pb-2">
          <div className="flex items-center justify-between">
            <h2 className="text-[1.25rem] font-semibold text-gray-800">
              Notes
            </h2>
            <div className="flex items-center">
              <Button
                variant="ghost"
                size="sm"
                className="p-1"
                onClick={() => handleModalToggle(true)}
              >
                <Expand className="h-5 w-5 text-gray-600" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="p-1"
                onClick={addNewNote}
              >
                <Plus className="h-5 w-5 text-gray-600" />
              </Button>
              <Button variant="ghost" size="sm" className="p-1">
                <MoreVertical className="h-5 w-5 text-gray-600" />
              </Button>
            </div>
          </div>
        </div>

        {/* Notes List */}
        <div className="relative flex-1 overflow-y-auto px-4 py-2">
          {noteFetching && !noteLoading && (
            <div className="bg-background/40 pointer-events-none absolute inset-0 z-20 flex items-start justify-center backdrop-blur-[2px]">
              <div className="bg-card/90 ring-border mt-2 inline-flex items-center gap-3 rounded-full px-5 py-2 text-sm font-medium shadow-md ring-1">
                <span className="relative flex h-4 w-4">
                  <span className="bg-primary/30 absolute inline-flex h-full w-full animate-ping rounded-full" />
                  <span className="border-primary relative inline-flex h-4 w-4 animate-spin rounded-full border-2 border-t-transparent" />
                </span>
                Syncing notes...
              </div>
            </div>
          )}
          {renderNotesList(false)}

          {notes.length > 3 && (
            <div className="border-t border-gray-300 pt-4 text-center">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleModalToggle(true)}
                className="text-gray-600 hover:text-gray-800"
              >
                View All {noteData?.data?.length} Notes
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Modal - Conditionally rendered on top */}
      {(mode === "modal" || open || isModalOpen) && (
        <Dialog
          open={open || isModalOpen}
          onOpenChange={onOpenChange || handleModalToggle}
        >
          <DialogContent
            showCloseButton={isMobile ? true : false}
            className="h-[100dvh] max-h-[100dvh] w-full max-w-[100vw] border-gray-200 bg-white p-0 md:h-[84vh] md:max-h-[84vh] md:max-w-[42vw] dark:p-0"
          >
            <div className="wrapper flex h-full flex-col rounded-[1rem] bg-[#F0F7C399] p-[1.25rem]">
              <DialogHeader className="flex-none border-b border-gray-200 pb-4">
                <div className="flex items-center justify-between">
                  <DialogTitle className="text-[1.25rem] font-semibold text-gray-800">
                    Notes
                  </DialogTitle>

                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" className="p-1">
                      <MoreVertical className="h-5 w-5 text-gray-600" />
                    </Button>
                  </div>
                </div>
                <div className="relative flex items-start gap-3 py-2">
                  {/* Avatar */}
                  <div className="flex-shrink-0">
                    <S3Image
                      s3Key={user?.img || ""}
                      alt="User avatar"
                      className="h-8 w-8 rounded-full object-cover"
                      variant="profile"
                    />
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <Textarea
                      value={noteContent}
                      onChange={(e) => setNoteContent(e.target.value)}
                      className="min-h-[60px] resize-none border-gray-300 bg-[#F0F7C399] text-sm leading-relaxed text-gray-700"
                    />
                  </div>

                  <div className="flex flex-shrink-0 items-start gap-2">
                    <span className="text-xs font-medium text-gray-500">
                      {formatTime(new Date())}
                    </span>
                    <LoadingButton
                      isLoading={createNoteLoading}
                      loadingText=" "
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-1 hover:bg-gray-200"
                      onClick={async () => {
                        await saveNote();
                      }}
                    >
                      <Save className="h-3 w-3 text-green-600" />
                    </LoadingButton>
                  </div>
                </div>
              </DialogHeader>

              <div
                className="relative max-h-[60dvh] flex-1 overflow-y-auto px-0 py-4"
                style={{ scrollbarWidth: "none" }}
              >
                {noteFetching && !noteLoading && (
                  <div className="bg-background/40 pointer-events-none absolute inset-0 z-20 flex items-start justify-center backdrop-blur-[2px]">
                    <div className="bg-card/90 ring-border mt-2 inline-flex items-center gap-3 rounded-full px-5 py-2 text-sm font-medium shadow-md ring-1">
                      <span className="relative flex h-4 w-4">
                        <span className="bg-primary/30 absolute inline-flex h-full w-full animate-ping rounded-full" />
                        <span className="border-primary relative inline-flex h-4 w-4 animate-spin rounded-full border-2 border-t-transparent" />
                      </span>
                      Syncing notes...
                    </div>
                  </div>
                )}
                {renderNotesList(true)}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Delete confirmation dialog */}
      <AlertDialog open={!!deleteNoteId}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete note?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The note will be permanently
              removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={cancelDeleteNote}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeleteNote}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
