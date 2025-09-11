

import { useMemo, useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { TemplatePreviewModal } from "@/modules/property-listing/components/TemplatePreviewModal"
import { X, Undo2, Loader2 } from "lucide-react"
import { TemplateGrid } from "@/modules/property-listing/components/presentations/TemplateGrid"
import type { Category as CatType } from "@/modules/property-listing/components/presentations/types"
import { useFavoriteTemplateMutation } from "@/redux/api/presentations/presentationsApi"
import { useTemplatesLibrary } from "@/modules/property-listing/components/presentations/useTemplatesLibrary"
import { TemplateSidebar } from "@/modules/property-listing/components/presentations/TemplateSidebar"

interface TemplateLibraryModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onBack?: () => void
  onTemplateGenerate?: (templateId: string) => void
  isGenerating?: boolean
}

export function TemplateLibraryModal({ open, onOpenChange, onBack, onTemplateGenerate, isGenerating }: TemplateLibraryModalProps) {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("")
  const [isPreparingPreview, setIsPreparingPreview] = useState(false)
  const [prepareToken, setPrepareToken] = useState<number>(0)

  const { state, actions } = useTemplatesLibrary("public")
  const { scope, items, nextCursor, isLoading: isLoadingTemplates, isFetching, categories: categoryCounts, selectedBrowse, activeCategory, favoritesOnly, mainCounts } = state
  const [favoriteTemplate] = useFavoriteTemplateMutation()

  const browseCategories: CatType[] = useMemo(() => {
    return (categoryCounts || []).map(c => ({ id: c.id, name: c.name, count: c.count }))
  }, [categoryCounts])


  const templates = useMemo(() => {
    return (items || []).map(t => ({
      id: t.id,
      title: t.name,
      category: t.category || "Uncategorized",
      pages: t.pageCount,
      thumbnail: t.thumbnailUrl || "",
      isFavorite: !!t.isFavorite,
      isBookmarked: false,
    }))
  }, [items])

  const norm = (s: string | undefined) => (s || '').toString().trim().toLowerCase()

  const getFilteredTemplates = () => {
    if (!selectedBrowse || selectedBrowse.length === 0) return templates
    const selectedSet = new Set(selectedBrowse.map(norm))
    return templates.filter(t => selectedSet.has(norm(t.category)))
  }
  const getTemplatesByCategory = (categoryId: string) => {
    const target = norm(categoryId)
    return templates.filter((t) => norm(t.category) === target)
  }

  const handleTemplateClick = (templateId: string) => {
    setSelectedTemplateId(templateId)
    const token = Date.now()
    setPrepareToken(token)
    setIsPreparingPreview(true)
    setIsPreviewOpen(false)
  }

  const handlePreviewBack = () => {
    setIsPreviewOpen(false)
    setPrepareToken(0) // invalidate any in-flight preparation
    // Optional: clear selection to stop background refetches
    // setSelectedTemplateId("")
  }

  const handleTemplateGenerate = (templateId: string) => {
    onTemplateGenerate?.(templateId)
    setIsPreviewOpen(false)
  }

  const toggleFavorite = async (templateId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      await favoriteTemplate(templateId).unwrap()
    } catch (err) {
      console.error("favorite failed", err)
    }
  }

  return (
    <>
      <Dialog open={open && !isPreviewOpen} onOpenChange={onOpenChange}>
          <DialogContent showCloseButton={false} className="bg-card min-w-[72vw] rounded-[0.5rem] text-card-foreground max-w-7xl min-h-[90vh] max-h-[90vh] overflow-hidden p-0" style={{ scrollbarWidth: 'none' }}>
          <DialogHeader className="px-6 py-6 border-b">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon" onClick={onBack}>
                  <Undo2 className="h-4 w-4" />
                </Button>
                <DialogTitle className="text-xl font-semibold">Presentation Templates Library</DialogTitle>
              </div>
              <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </DialogHeader>

          <div className="flex flex-1 h-[95%] overflow-hidden px-6">
            {/* Sidebar */}
            <TemplateSidebar
              scope={scope}
              onScopeChange={(s)=>{ actions.setScope(s); actions.setFavoritesOnly(false); actions.setSelectedBrowse([]); }}
              categories={browseCategories}
              selectedBrowse={selectedBrowse}
              onBrowseChange={(sel)=>{ actions.setSelectedBrowse(sel); }}
              counts={mainCounts}
              favoritesActive={favoritesOnly}
              onFavoritesChange={(active)=> actions.setFavoritesOnly(active)}
            />

            {/* Main Content */}
            <div className="flex-1 h-[85vh] overflow-auto">
              <ScrollArea className="h-full">
                <div className="p-6 overflow-auto mb-10">
                  {(!activeCategory && scope === "public") ? (
                    (templates.length === 0 ? (
                      <div className="flex items-center justify-center py-24 text-sm text-muted-foreground">No templates</div>
                    ) : (
                      <div className="space-y-8">
                        {(selectedBrowse && selectedBrowse.length > 0
                          ? browseCategories.filter(c => new Set(selectedBrowse.map(norm)).has(norm(c.id)))
                          : browseCategories
                        ).map((category) => {
                          const categoryTemplates = getTemplatesByCategory(category.id)
                          return (
                            <div key={category.id}>
                              <div className="flex items-center gap-2 mb-4">
                                <h2 className="text-lg font-semibold">{category.name}</h2>
                                <Badge variant="secondary">{categoryTemplates.length}</Badge>
                              </div>
                              <TemplateGrid
                                templates={categoryTemplates}
                                onPreview={handleTemplateClick}
                                onToggleFavorite={toggleFavorite}
                              />
                            </div>
                          )
                        })}
                      </div>
                    ))
                  ) : (
                    <div className="overflow-auto">
                      <div className="flex items-center gap-2 mb-6">
                        <h2 className="text-lg font-semibold">Templates</h2>
                        <Badge variant="secondary">{getFilteredTemplates().length}</Badge>
                      </div>
                      <TemplateGrid
                        templates={getFilteredTemplates()}
                        onPreview={handleTemplateClick}
                        onToggleFavorite={toggleFavorite}
                        isLoading={(isLoadingTemplates || isFetching) && templates.length === 0}
                        isAppending={isFetching && templates.length > 0}
                        emptyMessage={activeCategory ? `No templates in ${activeCategory}` : "No templates"}
                      />
                      {(nextCursor && getFilteredTemplates().length > 0) && (
                        <div className="mt-4 flex justify-center">
                          <Button variant="secondary" onClick={() => actions.loadMore()} disabled={isFetching}>
                            {isFetching ? "Loading..." : "Load more"}
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Preparation dialog */}
      <Dialog open={isPreparingPreview} onOpenChange={setIsPreparingPreview}>
        <DialogContent showCloseButton={false} className="bg-card rounded-[0.5rem] text-card-foreground max-w-sm p-6">
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin" />
            <div className="flex flex-col">
              <DialogTitle className="text-base font-semibold">Preparing template preview…</DialogTitle>
              <span className="text-xs text-muted-foreground">Generating slide thumbnails</span>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <TemplatePreviewModal
        open={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
        onBack={handlePreviewBack}
        templateId={selectedTemplateId}
        onGenerate={handleTemplateGenerate}
        isGenerating={isGenerating}
        prepareToken={prepareToken}
        onPrepared={(token) => {
          // Only open if this preparation is the latest and we are still in preparing state
          if (token === prepareToken && isPreparingPreview) {
            setIsPreparingPreview(false)
            setIsPreviewOpen(true)
          }
        }}
      />
    </>
  )
}
