import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { TemplatePreviewModal } from "@/modules/property-listing/components/TemplatePreviewModal"
import { X, Undo2, FileText, Plus } from "lucide-react"
import { CategoryCheckboxList, type CategoryItem } from "@/modules/property-listing/components/presentations/CategoryCheckboxList"
import { TemplateGrid } from "@/modules/property-listing/components/presentations/TemplateGrid"
import type { Template, Category as CatType } from "@/modules/property-listing/components/presentations/types"

interface TemplateLibraryModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onBack?: () => void
  onTemplateGenerate?: (templateId: string) => void
}

// Types moved to presentations/types.ts

export function TemplateLibraryModal({ open, onOpenChange, onBack, onTemplateGenerate }: TemplateLibraryModalProps) {
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("")

  const categories: CatType[] = [
    { id: "all", name: "All Templates", count: 10 },
    { id: "my", name: "My Templates", count: 2 },
    { id: "favorites", name: "Favorites", count: 5 },
  ]

  const browseCategories: CatType[] = [
    { id: "acquisition", name: "Acquisition Presentation", count: 3 },
    { id: "dispo", name: "Dispo Presentation", count: 3 },
    { id: "lending", name: "Lending Presentation", count: 2 },
    { id: "preshop", name: "Pre-shop Presentation", count: 2 },
  ]

  const [selectedBrowse, setSelectedBrowse] = useState<string[]>([])

  const templates: Template[] = [
    // Acquisition Presentations
    {
      id: "acq-1",
      title: "Company Logo Acquisition",
      category: "acquisition",
      pages: 6,
      thumbnail: "https://picsum.photos/180/120?random=1",
      isFavorite: true,
      isBookmarked: false,
    },
    {
      id: "acq-2",
      title: "Real Estate Acquisition",
      category: "acquisition",
      pages: 6,
      thumbnail: "https://picsum.photos/180/120?random=2",
      isFavorite: false,
      isBookmarked: true,
    },
    {
      id: "acq-3",
      title: "Modern Real Estate",
      category: "acquisition",
      pages: 6,
      thumbnail: "https://picsum.photos/180/120?random=3",
      isFavorite: true,
      isBookmarked: false,
    },
    {
      id: "acq-4",
      title: "Investing in Real Estate",
      category: "acquisition",
      pages: 6,
      thumbnail: "https://picsum.photos/180/120?random=4",
      isFavorite: false,
      isBookmarked: true,
    },
    {
      id: "acq-5",
      title: "Investing in Property",
      category: "acquisition",
      pages: 6,
      thumbnail: "https://picsum.photos/180/120?random=5",
      isFavorite: false,
      isBookmarked: false,
    },
    // Dispo Presentations
    {
      id: "dispo-1",
      title: "Real Estate Presentation",
      category: "dispo",
      pages: 6,
      thumbnail: "https://picsum.photos/180/120?random=6",
      isFavorite: true,
      isBookmarked: false,
    },
    {
      id: "dispo-2",
      title: "Real Estate Listing Presentation",
      category: "dispo",
      pages: 6,
      thumbnail: "https://picsum.photos/180/120?random=7",
      isFavorite: false,
      isBookmarked: true,
    },
    {
      id: "dispo-3",
      title: "Real Estate Modern Presentation",
      category: "dispo",
      pages: 6,
      thumbnail: "https://picsum.photos/180/120?random=8",
      isFavorite: true,
      isBookmarked: false,
    },
    // Lending Presentations
    {
      id: "lending-1",
      title: "Real Estate Discover Opportunities",
      category: "lending",
      pages: 6,
      thumbnail: "https://picsum.photos/180/120?random=9",
      isFavorite: false,
      isBookmarked: true,
    },
    {
      id: "lending-2",
      title: "Real Estate Listing",
      category: "lending",
      pages: 6,
      thumbnail: "https://picsum.photos/180/120?random=10",
      isFavorite: false,
      isBookmarked: true,
    },
    {
      id: "lending-3",
      title: "Luxury Apartment",
      category: "lending",
      pages: 6,
      thumbnail: "https://picsum.photos/180/120?random=11",
      isFavorite: true,
      isBookmarked: false,
    },
  ]

  const getFilteredTemplates = () => {
    if (selectedCategory === "all") return templates
    if (selectedCategory === "favorites") return templates.filter((t) => t.isFavorite)
    if (selectedCategory === "my") return templates.slice(0, 2) // Mock user templates
    return templates.filter((t) => t.category === selectedCategory)
  }

  const getTemplatesByCategory = (categoryId: string) => {
    return templates.filter((t) => t.category === categoryId)
  }

  const handleTemplateClick = (templateId: string) => {
    setSelectedTemplateId(templateId)
    setIsPreviewOpen(true)
  }

  const handlePreviewBack = () => {
    setIsPreviewOpen(false)
  }

  const handleTemplateGenerate = (templateId: string) => {
    onTemplateGenerate?.(templateId)
    setIsPreviewOpen(false)
  }

  const toggleFavorite = (templateId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    // Handle favorite toggle logic
    console.log("Toggle favorite:", templateId)
  }

  const toggleBookmark = (templateId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    // Handle bookmark toggle logic
    console.log("Toggle bookmark:", templateId)
  }

  return (
    <>
      <Dialog open={open && !isPreviewOpen} onOpenChange={onOpenChange}>
        <DialogContent showCloseButton={false} className="bg-card min-w-[72vw] rounded-2xl text-card-foreground max-w-7xl min-h-[90vh] max-h-[90vh] overflow-hidden p-0">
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
            <div className="w-72 h-[77vh] border border-border rounded-2xl overflow-hidden bg-card">
              <ScrollArea className="h-full">
                <div className="p-4 space-y-6">
                  {/* Main Categories */}
                  <div className="space-y-2">
                    {categories.map((category) => (
                      <button
                        key={category.id}
                        onClick={() => setSelectedCategory(category.id)}
                        className={`w-full flex items-center justify-between p-3 rounded-lg text-left transition-colors ${
                          selectedCategory === category.id ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <FileText className="h-4 w-4" />
                          <span className="font-medium text-sm">{category.name}</span>
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          {category.count}
                        </Badge>
                      </button>
                    ))}
                  </div>

                  {/* Browse Categories */}
                  <CategoryCheckboxList
                    title="Browse Categories"
                    categories={browseCategories as unknown as CategoryItem[]}
                    selected={selectedBrowse}
                    onChange={(sel) => {
                      setSelectedBrowse(sel)
                      // if exactly one selected, set as active filter to mimic previous behavior
                      if (sel.length === 1) setSelectedCategory(sel[0])
                      if (sel.length === 0) setSelectedCategory("all")
                    }}
                  />

                  {/* Create Custom Template */}
                  <div className="w-full border text-sm border-border border-dashed rounded-lg bg-muted">
                    <span className="flex items-center justify-start gap-2  px-4 py-2 rounded-md cursor-pointer select-none">
                      <Plus className="h-4 w-4" />
                      Create Custom Template
                    </span>
                  </div>
                </div>
              </ScrollArea>
            </div>

            {/* Main Content */}
            <div className="flex-1 h-[85vh] overflow-auto">
              <ScrollArea className="h-full">
                <div className="p-6 overflow-auto">
                  {selectedCategory === "all" ? (
                    <div className="space-y-8">
                      {browseCategories.map((category) => {
                        const categoryTemplates = getTemplatesByCategory(category.id)
                        if (categoryTemplates.length === 0) return null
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
                              onToggleBookmark={toggleBookmark}
                            />
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="overflow-auto">
                      <div className="flex items-center gap-2 mb-6">
                        <h2 className="text-lg font-semibold">
                          {categories.find((c) => c.id === selectedCategory)?.name ||
                            browseCategories.find((c) => c.id === selectedCategory)?.name}
                        </h2>
                        <Badge variant="secondary">{getFilteredTemplates().length}</Badge>
                      </div>
                      <TemplateGrid
                        templates={getFilteredTemplates()}
                        onPreview={handleTemplateClick}
                        onToggleFavorite={toggleFavorite}
                        onToggleBookmark={toggleBookmark}
                      />
                    </div>
                  )}
                </div>
              </ScrollArea>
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
      />
    </>
  )
}
