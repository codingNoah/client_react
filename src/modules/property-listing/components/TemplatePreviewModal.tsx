import { useEffect, useRef, useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { X, Undo2, ChevronLeft, ChevronRight, Loader2 } from "lucide-react"
import { useGetTemplateByIdQuery, useGetTemplateContentUrlQuery } from "@/redux/api/presentations/presentationsApi"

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
  // Used to tie a specific preparation request to the caller to avoid races
  prepareToken?: number
  onPrepared?: (token: number) => void
}

interface TemplateSlide { id: string; thumbnail?: string; title?: string }

interface TemplateData {
  id: string
  title: string
  category: string
  slides: TemplateSlide[]
}

// Simple in-memory cache to avoid regenerating thumbnails repeatedly per session
const templateSlidesCache: Map<string, TemplateSlide[]> = new Map()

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
  prepareToken,
  onPrepared,
}: TemplatePreviewModalProps) {
  // Always start with the first slide as the main preview
  const [selectedSlide, setSelectedSlide] = useState(0)

  // Fetch real template meta + content URL
  const { data: templateMeta, isLoading: isLoadingTemplate } = useGetTemplateByIdQuery(templateId!, { skip: !templateId || !!slidesOverride })
  const { data: contentMeta } = useGetTemplateContentUrlQuery(templateId!, { skip: !templateId || !!slidesOverride })

  const [serverSlides, setServerSlides] = useState<TemplateSlide[] | undefined>(undefined)

  useEffect(() => {
    let cancelled = false
    const controller = new AbortController()

    const prep = async () => {
      if (!templateId || slidesOverride) return

      // Cache hit: use immediately
      const cached = templateSlidesCache.get(templateId)
      if (cached && cached.length > 0) {
        setServerSlides(cached)
        if (onPrepared && prepareToken) onPrepared(prepareToken)
        return
      }

      // If we don't have a URL or backend returned no slides, we'll fall back below
      const url = contentMeta?.url
      if (!url) return

      try {
        const resp = await fetch(url, { signal: controller.signal })
        const json = await resp.json()
        const slides = Array.isArray(json?.slides) ? (json.slides as any[]) : []
        if (cancelled) return

        // No slides in JSON: bail to fallback later
        if (slides.length === 0) return

        // Lazy import and incremental thumbnail generation
        const { generateSlideThumbnail } = await import("@/modules/reports-slide/utils/normalize")
        const generated: TemplateSlide[] = []
        let preparedEmitted = false
        for (let i = 0; i < slides.length; i++) {
          if (cancelled) return
          try {
            const jpeg = await generateSlideThumbnail(slides[i] as any)
            generated.push({ id: slides[i]?.id || `page-${i + 1}`, thumbnail: jpeg, title: slides[i]?.title || `Page ${i + 1}` })
          } catch {
            generated.push({ id: slides[i]?.id || `page-${i + 1}`, thumbnail: templateMeta?.thumbnailUrl || "", title: slides[i]?.title || `Page ${i + 1}` })
          }
          if (cancelled) return
          // Update UI incrementally
          setServerSlides(generated.slice())
          // Notify after first slide to open the modal fast
          if (!preparedEmitted) {
            preparedEmitted = true
            if (onPrepared && prepareToken) onPrepared(prepareToken)
          }
        }
        if (!cancelled && generated.length > 0) {
          templateSlidesCache.set(templateId, generated)
        }
      } catch (e) {
        if (!cancelled) {
          console.warn("Failed to load template content", e)
        }
      }
    }

    prep()

    return () => {
      cancelled = true
      try { controller.abort() } catch {}
    }
  }, [templateId, contentMeta?.url, slidesOverride, templateMeta?.thumbnailUrl, onPrepared, prepareToken])

  // Fallback when JSON not available: use pageCount to create shell slides using template thumbnail
  useEffect(() => {
    if (!templateId || slidesOverride) return
    if (serverSlides && serverSlides.length > 0) return
    if (!templateMeta?.pageCount) return
    // If JSON not loaded, display quick pageCount-based placeholders
    const fallback = Array.from({ length: templateMeta.pageCount }).map((_, i) => ({ id: `${templateMeta.id}-page-${i + 1}`, thumbnail: templateMeta.thumbnailUrl || "", title: `Page ${i + 1}` }))
    setServerSlides(fallback)
  }, [templateId, slidesOverride, templateMeta?.pageCount, templateMeta?.thumbnailUrl, serverSlides])

  // Priority: overrides > serverSlides (JSON or fallback) > minimal
  const slidesForRender: TemplateSlide[] = slidesOverride && slidesOverride.length > 0
    ? slidesOverride
    : (serverSlides && serverSlides.length > 0)
      ? serverSlides
      : [{ id: "p-1" }]

  const templateData: TemplateData = {
    id: templateId || "preview",
    title: titleOverride || templateMeta?.name || "Preview",
    category: templateMeta?.category || "Preview",
    slides: slidesForRender,
  }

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

            {/* Main Preview */}
            <div className="relative bg-muted rounded-lg overflow-hidden flex items-center justify-center" style={{ minHeight: 360 }}>
              {isLoadingTemplate && !slidesOverride ? (
                <div className="w-full h-[360px] animate-pulse bg-muted" />
              ) : (
                <img
                  src={mainSlide?.thumbnail || templateMeta?.thumbnailUrl || ""}
                  alt={mainSlide?.title || "Slide Preview"}
                  className="object-contain"
                  style={{ display: "block", maxWidth: "100%", maxHeight: "100%" }}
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
                            alt={slide.title || `Page ${index + 1}`}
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
