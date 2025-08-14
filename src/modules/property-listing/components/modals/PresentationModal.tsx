import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { TemplateLibraryModal } from "@/modules/property-listing/components/TemplateLibraryModal"
import { Separator } from "@radix-ui/react-separator"

import {
  X,
  MapPin,
  FileText,
  Calendar,
  Eye,
  Share2,
  Download,
  Star,
  MoreHorizontal,
  Plus,
  Presentation,
} from "lucide-react"

const presentationSchema = z.object({
  name: z.string().min(1, "Presentation name is required"),
})

interface PresentationsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

interface PresentationItem {
  id: string
  title: string
  type: string
  pages: number
  created: string
  updated: string
  views: number
  thumbnail: string
}

// Helper to get a random image from picsum.photos with a unique seed
const getRandomImageUrl = (width: number, height: number, seed: string | number) =>
  `https://picsum.photos/seed/${seed}/${width}/${height}`

export function PresentationsModal({ open, onOpenChange }: PresentationsModalProps) {
  const [activeTab, setActiveTab] = useState("generated")
  const [isTemplateLibraryOpen, setIsTemplateLibraryOpen] = useState(false)
  const [presentations, setPresentations] = useState<PresentationItem[]>([
    {
      id: "1",
      title: "123 Main St. Acquisitions Presentation",
      type: "Acquisitions Presentation",
      pages: 4,
      created: "Jul 21, 2025",
      updated: "Jul 21, 2025",
      views: 0,
      thumbnail: getRandomImageUrl(120, 80, "presentation-1"),
    },
    {
      id: "2",
      title: "123 Main St. Acquisitions Presentation",
      type: "Lender Presentation",
      pages: 7,
      created: "Jul 21, 2025",
      updated: "Jul 21, 2025",
      views: 3,
      thumbnail: getRandomImageUrl(120, 80, "presentation-2"),
    },
  ])

  const form = useForm<z.infer<typeof presentationSchema>>({
    resolver: zodResolver(presentationSchema),
    defaultValues: {
      name: "",
    },
  })

  const drafts: PresentationItem[] = [
    {
      id: "3",
      title: "Draft Presentation",
      type: "Draft",
      pages: 2,
      created: "Jul 20, 2025",
      updated: "Jul 20, 2025",
      views: 0,
      thumbnail: getRandomImageUrl(120, 80, "draft-3"),
    },
  ]

  const onSubmit = (values: z.infer<typeof presentationSchema>) => {
    const now = Date.now()
    const newPresentation: PresentationItem = {
      id: `blank-${now}`,
      title: values.name,
      type: "Custom Presentation",
      pages: 1,
      created: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      updated: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      views: 0,
      thumbnail: getRandomImageUrl(120, 80, `custom-${now}`),
    }

    setPresentations((prev) => [newPresentation, ...prev])
    form.reset()
    console.log("Created blank presentation:", values)
  }

  const handleTemplateLibrary = () => {
    setIsTemplateLibraryOpen(true)
  }

  const handleTemplateLibraryBack = () => {
    setIsTemplateLibraryOpen(false)
  }

  const handleTemplateGenerate = (templateId: string) => {
    // Create new presentation from selected template
    const templateNames: Record<string, string> = {
      "acq-1": "Company Logo Acquisition",
      "acq-2": "Real Estate Acquisition",
      "acq-3": "Modern Real Estate",
      "acq-4": "Investing in Real Estate",
      "acq-5": "Investing in Property",
      "dispo-1": "Real Estate Presentation",
      "dispo-2": "Real Estate Listing Presentation",
      "dispo-3": "Real Estate Modern Presentation",
      "lending-1": "Real Estate Discover Opportunities",
      "lending-2": "Real Estate Listing",
      "lending-3": "Luxury Apartment",
    }

    const now = Date.now()
    const newPresentation: PresentationItem = {
      id: `template-${templateId}-${now}`,
      title: `123 Main St. ${templateNames[templateId] || "Template"} Presentation`,
      type: templateNames[templateId] || "Template Presentation",
      pages: 6,
      created: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      updated: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      views: 0,
      thumbnail: getRandomImageUrl(120, 80, `template-${templateId}-${now}`),
    }

    setPresentations((prev) => [newPresentation, ...prev])
    setIsTemplateLibraryOpen(false)
    setActiveTab("generated") 
    console.log("Generated presentation from template:", templateId)
  }

  return (
    <>
      <Dialog open={open && !isTemplateLibraryOpen} onOpenChange={onOpenChange}>
        <DialogContent showCloseButton={false}  className="bg-card text-card-foreground min-w-[52vw] max-w-7xl max-h-[90vh] gap-0 overflow-auto p-0 rounded-3xl">
          <DialogHeader className="px-6 py-3 border-b">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Presentation className="h-6 w-6" />
                <div>
                  <DialogTitle className="text-xl font-semibold">Presentations</DialogTitle>
                  <div className="flex items-center gap-1 text-sm font-[500] text-muted-foreground mt-1">
                    <MapPin className="h-4 w-4 text-destructive" />
                    <span className="text-[1rem]">123 Main St, Springfield IL 54186</span>
                  </div>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-auto px-6 py-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="text-muted-foreground grid w-fit grid-cols-2 mb-6 bg-card">
                <TabsTrigger value="generated" className="bg-card pb-3 text-[1rem] data-[state=active]:text-card-foreground data-[state=active]:border-primary data-[state=active]:bg-card dark:data-[state=active]:border-primary h-full rounded-none border-0 border-b-1 border-transparent data-[state=active]:shadow-none">
                  Generated Presentations
                  <Badge variant="secondary" className="ml-1">
                    {presentations.length}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger value="drafts" className="bg-card pb-3 text-[1rem] data-[state=active]:text-card-foreground data-[state=active]:border-primary data-[state=active]:bg-card dark:data-[state=active]:border-primary h-full rounded-none border-0 border-b-1 border-transparent data-[state=active]:shadow-none">
                  Drafts
                  <Badge variant="secondary" className="ml-1">
                    {drafts.length}
                  </Badge>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="generated" className="space-y-6">
                {presentations.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">You haven't created any presentations yet.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {presentations.map((presentation) => (
                      <div
                        key={presentation.id}
                        className="flex items-center gap-4 p-4 border border-border rounded-[0.5rem] hover:bg-muted/50 transition-colors"
                      >
                        <img
                          src={presentation.thumbnail || getRandomImageUrl(120, 80, presentation.id)}
                          alt={presentation.title}
                          className="w-[8.4375rem] h-[4.375rem] object-cover rounded border"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-[600] text-muted-foreground truncate">{presentation.title}</h3>
                            <Badge className="text-xs text-muted-foreground rounded-[0.625rem] bg-muted">
                              {presentation.type}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-[0.75rem] text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <FileText className="h-4 w-4" />
                              <span>{presentation.pages} Pages</span>
                              <Separator
                                orientation="vertical"
                                className="h-5 bg-border w-[1px]"
                              />
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              <span>Created {presentation.created}</span>
                              <Separator
                                orientation="vertical"
                                className="h-5 bg-border w-[1px]"
                              />
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              <span>Updated {presentation.updated}</span>
                              <Separator
                                orientation="vertical"
                                className="h-5 bg-border w-[1px]"
                              />
                            </div>
                            <div className="flex items-center gap-1">
                              <Eye className="h-4 w-4" />
                              <span>{presentation.views} Views</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="icon">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <Share2 className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <Star className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="drafts" className="space-y-6">
                {drafts.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">No drafts available.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {drafts.map((draft) => (
                      <div
                        key={draft.id}
                        className="flex items-center gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <img
                          src={draft.thumbnail || getRandomImageUrl(120, 80, draft.id)}
                          alt={draft.title}
                          className="w-20 h-14 object-cover rounded border"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-medium truncate">{draft.title}</h3>
                            <Badge variant="outline" className="text-xs">
                              {draft.type}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <FileText className="h-4 w-4" />
                              <span>{draft.pages} Pages</span>
                            </div>
                            <Separator
                                orientation="vertical"
                                className="h-5 bg-border w-[1px]"
                            />
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              <span>Created {draft.created}</span>
                            </div>
                            <Separator
                                orientation="vertical"
                                className="h-5 bg-border w-[1px]"
                            />
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              <span>Updated {draft.updated}</span>
                            </div>
                            <Separator
                                orientation="vertical"
                                className="h-5 bg-border w-[1px]"
                            />
                            <div className="flex items-center gap-1">
                              <Eye className="h-4 w-4" />
                              <span>{draft.views} Views</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="icon">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <Share2 className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <Star className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>

            {/* Template and Blank Presentation Cards */}
            <div className="grid md:grid-cols-2 gap-6 mt-8">
              {/* Presentation Templates Card */}
              <div className="border rounded-lg p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4 mb-4">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <Presentation className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-2">Presentation Templates</h3>
                    <p className="text-muted-foreground text-sm mb-4">
                      Jump start with an prebuilt slide to auto-fill your data
                    </p>
                  </div>
                </div>

                {/* Template Thumbnails Grid */}
                <div className="grid grid-cols-4 gap-2 mb-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="aspect-[4/3] bg-muted rounded border">
                      <img
                        src={getRandomImageUrl(80, 60, `template-thumb-${i + 1}`)}
                        alt={`Template ${i + 1}`}
                        className="w-full h-full object-cover rounded"
                      />
                    </div>
                  ))}
                </div>

                <Button onClick={handleTemplateLibrary} className="w-full">
                  Go to Template Library
                </Button>
              </div>

              {/* Blank Presentation Card */}
              <div className="border rounded-lg p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4 mb-4">
                  <div className="p-3 bg-green-50 rounded-lg">
                    <Plus className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-2">Blank Presentation</h3>
                    <p className="text-muted-foreground text-sm mb-4">Design from scratch using the slides builder</p>
                  </div>
                </div>

                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Presentation Name <span className="text-red-500">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter Your Presentation Name"
                              value={field.value}
                              onChange={field.onChange}
                              onBlur={field.onBlur}
                              name={field.name}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full">
                      Create New Presentation
                    </Button>
                  </form>
                </Form>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <TemplateLibraryModal
        open={isTemplateLibraryOpen}
        onOpenChange={setIsTemplateLibraryOpen}
        onBack={handleTemplateLibraryBack}
        onTemplateGenerate={handleTemplateGenerate}
      />
    </>
  )
}
