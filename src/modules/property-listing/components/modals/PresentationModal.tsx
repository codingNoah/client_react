import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { TemplateLibraryModal } from "@/modules/property-listing/components/TemplateLibraryModal"
import { PresentationHeader } from "@/modules/property-listing/components/presentations/PresentationHeader"
import { PresentationList } from "@/modules/property-listing/components/presentations/PresentationList"
import { getRandomImageUrl, type PresentationItem } from "@/modules/property-listing/components/presentations/presentationUtils"

import { Plus } from "lucide-react"

const presentationSchema = z.object({
  name: z.string().min(1, "Presentation name is required"),
})

interface PresentationsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

// PresentationItem moved to presentationUtils

// getRandomImageUrl moved to presentationUtils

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
          <PresentationHeader onClose={() => onOpenChange(false)} />

          <div className="flex-1 overflow-auto mx-6 py-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full gap-0">
              <div className="h-fit pb-[6px] mb-4 border-b border-border">
                <TabsList className="text-muted-foreground border-b-2 border-border grid w-fit grid-cols-2 bg-card">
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
              </div>

              <TabsContent value="generated" className="space-y-6">
                <PresentationList items={presentations} />
              </TabsContent>

              <TabsContent value="drafts" className="space-y-6">
                <PresentationList items={drafts} />
              </TabsContent>
            </Tabs>

            {/* Template and Blank Presentation Cards */}
            <div className="grid md:grid-cols-2 gap-6 mt-8">
              {/* Presentation Templates Card */}
              <div className="border rounded-lg p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4 mb-4">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <span className="h-6 w-6 inline-block rounded bg-blue-200" />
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
