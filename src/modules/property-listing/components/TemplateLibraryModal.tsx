import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { TemplatePreviewModal } from "@/modules/property-listing/components/TemplatePreviewModal"
import { X, ArrowLeft, Star, Bookmark, FileText, Plus } from "lucide-react"

interface TemplateLibraryModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onBack?: () => void
  onTemplateGenerate?: (templateId: string) => void
}

interface Template {
  id: string
  title: string
  category: string
  pages: number
  thumbnail: string
  isFavorite: boolean
  isBookmarked: boolean
}

interface Category {
  id: string
  name: string
  count: number
}

export function TemplateLibraryModal({ open, onOpenChange, onBack, onTemplateGenerate }: TemplateLibraryModalProps) {
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("")

  const categories: Category[] = [
    { id: "all", name: "All Templates", count: 10 },
    { id: "my", name: "My Templates", count: 2 },
    { id: "favorites", name: "Favorites", count: 5 },
  ]

  const browseCategories: Category[] = [
    { id: "acquisition", name: "Acquisition Presentation", count: 3 },
    { id: "dispo", name: "Dispo Presentation", count: 3 },
    { id: "lending", name: "Lending Presentation", count: 2 },
    { id: "preshop", name: "Pre-shop Presentation", count: 2 },
  ]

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
        <DialogContent showCloseButton={false} className="bg-card min-w-[72vw] text-card-foreground max-w-7xl max-h-[90vh] overflow-hidden p-0">
          <DialogHeader className="px-6 py-4 border-b">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon" onClick={onBack}>
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <DialogTitle className="text-xl font-semibold">Presentation Templates Library</DialogTitle>
              </div>
              <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </DialogHeader>

          <div className="flex flex-1 overflow-hidden">
            {/* Sidebar */}
            <div className="w-72 border-r bg-muted/30">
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
                          <span className="font-medium">{category.name}</span>
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          {category.count}
                        </Badge>
                      </button>
                    ))}
                  </div>

                  {/* Browse Categories */}
                  <div>
                    <h3 className="font-medium text-sm text-muted-foreground mb-3 px-3">Browse Categories</h3>
                    <div className="space-y-1">
                      {browseCategories.map((category) => (
                        <button
                          key={category.id}
                          onClick={() => setSelectedCategory(category.id)}
                          className={`w-full flex items-center justify-between p-3 rounded-lg text-left transition-colors ${
                            selectedCategory === category.id ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                          }`}
                        >
                          <span className="text-sm">{category.name}</span>
                          <Badge variant="outline" className="text-xs">
                            {category.count}
                          </Badge>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Create Custom Template */}
                  <div className="pt-4 border-t">
                    <Button variant="outline" className="w-full justify-start gap-2 bg-transparent">
                      <Plus className="h-4 w-4" />
                      Create Custom Template
                    </Button>
                  </div>
                </div>
              </ScrollArea>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-auto">
              <ScrollArea className="h-full">
                <div className="p-6 overflow-auto">
                  {selectedCategory === "all" ? (
                    // Show all templates grouped by category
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
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                              {categoryTemplates.map((template) => (
                                <div
                                  key={template.id}
                                  onClick={() => handleTemplateClick(template.id)}
                                  className="group relative border rounded-lg overflow-hidden hover:shadow-md transition-all cursor-pointer"
                                >
                                  <div className="aspect-[4/3] bg-muted">
                                    <img
                                      src={template.thumbnail || "/placeholder.svg"}
                                      alt={template.title}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  <div className="absolute top-2 right-2 flex gap-1">
                                    <Button
                                      variant="secondary"
                                      size="icon"
                                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                                      onClick={(e) => toggleFavorite(template.id, e)}
                                    >
                                      <Star
                                        className={`h-4 w-4 ${
                                          template.isFavorite ? "fill-yellow-400 text-yellow-400" : ""
                                        }`}
                                      />
                                    </Button>
                                    <Button
                                      variant="secondary"
                                      size="icon"
                                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                                      onClick={(e) => toggleBookmark(template.id, e)}
                                    >
                                      <Bookmark
                                        className={`h-4 w-4 ${
                                          template.isBookmarked ? "fill-blue-500 text-blue-500" : ""
                                        }`}
                                      />
                                    </Button>
                                  </div>
                                  <div className="absolute bottom-2 right-2">
                                    <Badge variant="secondary" className="text-xs">
                                      1 of {template.pages} Pages
                                    </Badge>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    // Show filtered templates
                    <div className="overflow-auto">
                      <div className="flex items-center gap-2 mb-6">
                        <h2 className="text-lg font-semibold">
                          {categories.find((c) => c.id === selectedCategory)?.name ||
                            browseCategories.find((c) => c.id === selectedCategory)?.name}
                        </h2>
                        <Badge variant="secondary">{getFilteredTemplates().length}</Badge>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {getFilteredTemplates().map((template) => (
                          <div
                            key={template.id}
                            onClick={() => handleTemplateClick(template.id)}
                            className="group relative border rounded-lg overflow-hidden hover:shadow-md transition-all cursor-pointer"
                          >
                            <div className="aspect-[4/3] bg-muted">
                              <img
                                src={template.thumbnail || "/placeholder.svg"}
                                alt={template.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="absolute top-2 right-2 flex gap-1">
                              <Button
                                variant="secondary"
                                size="icon"
                                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={(e) => toggleFavorite(template.id, e)}
                              >
                                <Star
                                  className={`h-4 w-4 ${template.isFavorite ? "fill-yellow-400 text-yellow-400" : ""}`}
                                />
                              </Button>
                              <Button
                                variant="secondary"
                                size="icon"
                                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={(e) => toggleBookmark(template.id, e)}
                              >
                                <Bookmark
                                  className={`h-4 w-4 ${template.isBookmarked ? "fill-blue-500 text-blue-500" : ""}`}
                                />
                              </Button>
                            </div>
                            <div className="absolute bottom-2 right-2">
                              <Badge variant="secondary" className="text-xs">
                                1 of {template.pages} Pages
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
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
