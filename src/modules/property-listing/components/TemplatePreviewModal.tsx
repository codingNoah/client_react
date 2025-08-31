import { useEffect, useRef, useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { X, Undo2, ChevronLeft, ChevronRight, Loader2 } from "lucide-react"
import { useGetTemplateByIdQuery } from "@/redux/api/presentations/presentationsApi"

interface TemplatePreviewModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onBack?: () => void
  templateId?: string
  onGenerate?: (templateId: string) => void
  // When provided, the modal will render these slides instead of mock data
  slidesOverride?: TemplateSlide[]
  titleOverride?: string
  hideActions?: boolean
  isGenerating?: boolean
}

interface TemplateSlide {
  id: string
  thumbnail: string
  title: string
}

interface TemplateData {
  id: string
  title: string
  category: string
  slides: TemplateSlide[]
}

export function TemplatePreviewModal({
  open,
  onOpenChange,
  onBack,
  templateId,
  onGenerate,
  slidesOverride,
  titleOverride,
  hideActions,
  isGenerating,
}: TemplatePreviewModalProps) {
  // Always start with the first slide as the main preview
  const [selectedSlide, setSelectedSlide] = useState(0)

  // Fetch real template meta when applicable
  const { data: templateMeta, isLoading: isLoadingTemplate } = useGetTemplateByIdQuery(templateId!, { skip: !templateId || !!slidesOverride })

  // Build page list from backend meta when available; if no per-page thumbs provided, use template thumbnail
  const serverSlides: TemplateSlide[] | undefined = templateMeta?.pageCount
    ? Array.from({ length: templateMeta.pageCount }).map((_, i) => ({
        id: `${templateMeta.id}-page-${i + 1}`,
        thumbnail: templateMeta.thumbnailUrl || "",
        title: `Page ${i + 1}`,
      }))
    : undefined

  // Robust priority: explicit overrides > real backend > minimal fallback
  const templateData: TemplateData = slidesOverride && slidesOverride.length > 0
    ? { id: templateId || "custom-preview", title: titleOverride || "Presentation Preview", category: "Preview", slides: slidesOverride }
    : (templateId && serverSlides)
      ? { id: templateId, title: templateMeta?.name || "Template", category: templateMeta?.category || "Template", slides: serverSlides }
      : { id: templateId || "preview", title: titleOverride || "Preview", category: "Preview", slides: [{ id: "p-1", thumbnail: "", title: "Page 1" }] }
  const totalSlides = templateData.slides.length
  const goPrev = () => setSelectedSlide((prev) => (prev - 1 + totalSlides) % totalSlides)
  const goNext = () => setSelectedSlide((prev) => (prev + 1) % totalSlides)

  const thumbButtonRefs = useRef<(HTMLButtonElement | null)[]>([])
  useEffect(() => {
    const el = thumbButtonRefs.current[selectedSlide]
    if (el) {
      el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" })
    }
  }, [selectedSlide])

  const handleGenerate = () => {
    onGenerate?.(templateData.id)
  }

  const handleCancel = () => {
    onOpenChange(false)
  }

  // Always show the selected slide as the main preview, default to the first slide
  const mainSlide = templateData.slides[selectedSlide] || templateData.slides[0]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="min-w-[50vw] bg-card text-card-foreground max-w-6xl max-h-[90vh] overflow-auto p-0">
        <DialogHeader className="px-6 py-4 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={onBack}>
                <Undo2 className="h-4 w-4" />
              </Button>
              <DialogTitle className="text-xl font-semibold">{templateData.category}</DialogTitle>
            </div>
            <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-auto px-6 py-6">
          <div className="space-y-6">
            {/* Template Title */}
            <div>
              <h2 className="text-2xl font-semibold mb-2">{templateData.title}</h2>
            </div>

            {/* Main Preview - just show the selected slide image, default to slide 1 */}
            <div className="relative bg-muted rounded-lg overflow-hidden flex items-center justify-center" style={{ minHeight: 360 }}>
              {isLoadingTemplate && !slidesOverride ? (
                <div className="w-full h-[360px] animate-pulse bg-muted" />
              ) : (
                <img
                  src={mainSlide?.thumbnail || templateMeta?.thumbnailUrl || ""}
                  alt={mainSlide?.title || "Slide Preview"}
                  className="object-contain"
                  style={{ display: "block", maxWidth: "100%,", maxHeight: "100%" }}
                />
              )}
              <div className="absolute bottom-4 right-4">
                <Badge variant="secondary" className="bg-black text-white">
                  {selectedSlide + 1} of {templateData.slides.length} Pages
                </Badge>
              </div>
            </div>

            {/* Slide Thumbnails Carousel */}
            <div className="relative">
              <ScrollArea className="w-full">
                <div className="flex gap-4 pb-4">
                  {templateData.slides.map((slide, index) => (
                    <button
                      key={slide.id}
                      ref={(el) => {
                        thumbButtonRefs.current[index] = el
                      }}
                      onClick={() => setSelectedSlide(index)}
                      className={`flex-shrink-0 border-2 rounded-lg overflow-hidden transition-all ${
                        selectedSlide === index ? "border-primary shadow-md" : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="w-32 h-24 bg-muted">
                        {isLoadingTemplate && !slidesOverride ? (
                          <div className="w-full h-full animate-pulse bg-muted" />
                        ) : (
                          <img
                            src={slide.thumbnail || templateMeta?.thumbnailUrl || ""}
                            alt={slide.title}
                            className="w-full h-full object-contain"
                          />
                        )}
                      </div>
                    </button>
                  ))}

                    <span
                        role="button"
                        tabIndex={0}
                        className="absolute left-[-1rem] top-1/2 -translate-y-1/2 rounded-full bg-card text-border border border-border hover:bg-black/60 flex items-center justify-center cursor-pointer"
                        onClick={goPrev}
                        aria-label="Previous"
                        
                    >
                        <ChevronLeft className="h-6 w-6" />
                    </span>
                    <span
                        role="button"
                        tabIndex={0}
                        className="absolute right-[-1rem] top-1/2 -translate-y-1/2 rounded-full bg-card text-border border border-border hover:bg-black/60 flex items-center justify-center cursor-pointer"
                        onClick={goNext}
                        aria-label="Next"
                    
                    >
                        <ChevronRight className="h-6 w-6" />
                    </span>
                </div>
              </ScrollArea>
            </div>

            {/* Action Buttons */}
            {!hideActions && (
              <div className="flex justify-end gap-4 pt-6 border-t">
                <Button variant="outline" onClick={handleCancel}>
                  Cancel
                </Button>
                <Button onClick={handleGenerate} disabled={!!isGenerating}>
                  {isGenerating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Generate this Template
                </Button>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
