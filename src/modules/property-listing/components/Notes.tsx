import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Edit, Save, Expand, MoreVertical, Plus } from "lucide-react"
import { useState } from "react"
import { formatTime } from "@/lib/utils"
import { useIsMobile } from "@/hooks/use-mobile"

interface Note {
  id: string
  avatar: string
  content: string
  timestamp: number
  author: string
}

const now = new Date()
const nowMs = now.getTime()
const hoursAgo = (h: number) => nowMs - h * 60 * 60 * 1000
const daysAgo = (d: number) => nowMs - d * 24 * 60 * 60 * 1000
const daysSinceWeekday = (weekdayIndex: number) => {
  // 0 = Sunday ... 6 = Saturday
  const delta = (now.getDay() + 7 - weekdayIndex) % 7 || 7
  return daysAgo(delta)
}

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
    content: "The property appears to be in fair condition, with solid structure and decent curb appeal.",
    timestamp: new Date("7/12/2025").getTime(),
    author: "test_user",
  },
  {
    id: "7",
    avatar: "https://randomuser.me/api/portraits/men/41.jpg",
    content: "exterior needs some attention to improve curb appeal and marketability.",
    timestamp: new Date("6/21/2025").getTime(),
    author: "other_user",
  },
]

// timestamps are numeric now (ms since epoch)

interface NotesProps {
  mode?: "inline" | "modal"
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export function Notes({ mode = "inline", open = false, onOpenChange }: NotesProps) {
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null)
  const [editContent, setEditContent] = useState("")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [pendingNewId, setPendingNewId] = useState<string | null>(null)
  const [notes, setNotes] = useState(() =>
    [...mockNotes].sort((a, b) => b.timestamp - a.timestamp),
  )

  const isMobile = useIsMobile()



  const startEditing = (noteId: string, content: string) => {
    setEditingNoteId(noteId)
    setEditContent(content)
  }

  const saveNote = (noteId: string) => {
    setNotes((prevNotes) => {
      const updatedNotes = prevNotes.map((note) =>
        note.id === noteId ? { ...note, content: editContent, timestamp: Date.now() } : note,
      )
      return updatedNotes.sort((a, b) => b.timestamp - a.timestamp)
    })
    setEditingNoteId(null)
    setEditContent("")
    if (pendingNewId === noteId) setPendingNewId(null)
  }

  const cancelEditing = () => {
    if (pendingNewId && editingNoteId === pendingNewId && editContent.trim() === "") {
      setNotes((prev) => prev.filter((n) => n.id !== pendingNewId))
      setPendingNewId(null)
    }
    setEditingNoteId(null)
    setEditContent("")
  }

  const handleModalToggle = (open: boolean) => {
    setIsModalOpen(open)
    onOpenChange?.(open)
    if (!open && pendingNewId) {
      const isEditingNew = editingNoteId === pendingNewId
      const typed = editContent.trim()
      setNotes((prev) => {
        const pending = prev.find((n) => n.id === pendingNewId)
        if (pending && pending.content.trim() === "" && (!isEditingNew || typed === "")) {
          return prev.filter((n) => n.id !== pendingNewId)
        }
        return prev
      })
      setPendingNewId(null)
      setEditingNoteId(null)
      setEditContent("")
    }
  }

  const addNewNote = () => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    const newNote: Note = {
      id,
      avatar: "https://randomuser.me/api/portraits/men/32.jpg",
      content: "",
      timestamp: Date.now(),
      author: "test_user",
    }
    setNotes((prev) => [newNote, ...prev])
    setEditingNoteId(id)
    setEditContent("")
    setPendingNewId(id)
    handleModalToggle(true)
  }

  const renderNotesList = (isModal = false) => {
    const displayedNotes = isModal ? notes : notes.slice(0, 3)

    return (
      <div className="space-y-0">
        {displayedNotes.map((note, index) => (
          <div key={note.id}>
            <div className="flex items-start gap-3 py-2 relative">
              {/* Avatar */}
              <div className="flex-shrink-0">
                <img
                  src={note.avatar || "/placeholder.svg"}
                  alt="User avatar"
                  className="w-8 h-8 rounded-full object-cover"
                />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                {editingNoteId === note.id ? (
                  <Textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="text-gray-700 text-sm leading-relaxed bg-[#F0F7C399] border-gray-300 resize-none min-h-[60px]"
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        cancelEditing()
                      }
                    }}
                  />
                ) : (
                  <p className="text-gray-700 text-sm leading-relaxed">{note.content}</p>
                )}
              </div>

              {/* Timestamp and Edit Button */}
              <div className="flex-shrink-0 flex items-start gap-2">
                <span className="text-xs text-gray-500 font-medium">{formatTime(note.timestamp)}</span>

                {note.author === "test_user" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="p-1 h-6 w-6 hover:bg-gray-200"
                    onClick={() => {
                      if (editingNoteId === note.id) {
                        saveNote(note.id)
                      } else {
                        startEditing(note.id, note.content)
                      }
                    }}
                  >
                    {editingNoteId === note.id ? (
                      <Save className="h-3 w-3 text-green-600" />
                    ) : (
                      <Edit className="h-3 w-3 text-gray-500" />
                    )}
                  </Button>
                )}
              </div>
            </div>

            {/* Divider - don't show after last item */}
            {index < displayedNotes.length - 1 && <div className="border-b border-gray-300" />}
          </div>
        ))}
      </div>
    )
  }

  return (
    <>
      {/* Inline Notes - Always visible */}
      <div className="w-full h-full bg-[#F0F7C399] rounded-[1.25rem]">
        {/* Header */}
        <div className="mx-4 mt-4 pb-2 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-[1.25rem] font-semibold text-gray-800">Notes</h2>
            <div className="flex items-center">
              <Button variant="ghost" size="sm" className="p-1" onClick={() => handleModalToggle(true)}>
                <Expand className="h-5 w-5 text-gray-600" />
              </Button>
              <Button variant="ghost" size="sm" className="p-1" onClick={addNewNote}>
                <Plus className="h-5 w-5 text-gray-600" />
              </Button>
              <Button variant="ghost" size="sm" className="p-1">
                <MoreVertical className="h-5 w-5 text-gray-600" />
              </Button>
            </div>
          </div>
        </div>

        {/* Notes List */}
        <div className="px-4 py-2 overflow-y-auto">
          {renderNotesList(false)}

          {notes.length > 3 && (
            <div className="text-center pt-4 border-t border-gray-300">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleModalToggle(true)}
                className="text-gray-600 hover:text-gray-800"
              >
                View All {notes.length} Notes
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Modal - Conditionally rendered on top */}
      {(mode === "modal" || open || isModalOpen) && (
        <Dialog open={open || isModalOpen} onOpenChange={onOpenChange || handleModalToggle}>
          <DialogContent
            showCloseButton={isMobile ? true : false}
            className="w-full max-w-[100vw] max-h-[100vh] md:max-h-[84vh] md:max-w-[42vw] h-[100vh] md:h-[84vh] bg-white p-0 sm:p-4 dark:p-0 border-gray-200"
          >
            <div className="wrapper bg-[#F0F7C399] rounded-[1rem] p-[1.25rem] h-full">
              <DialogHeader className="border-b border-gray-200 pb-4">
                <div className="flex items-center justify-between">
                  <DialogTitle className="text-[1.25rem] font-semibold text-gray-800">Notes</DialogTitle>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" className="p-1">
                      <MoreVertical className="h-5 w-5 text-gray-600" />
                    </Button>
                  </div>
                </div>
              </DialogHeader>

              <div className="px-0 py-4 h-[90vh] md:h-[65vh] overflow-y-auto" style={{ scrollbarWidth: "none"}}>{renderNotesList(true)}</div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  )
}
