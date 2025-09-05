import { useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { 
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { TemplateLibraryModal } from "@/modules/property-listing/components/TemplateLibraryModal"
import { PresentationHeader } from "@/modules/property-listing/components/presentations/PresentationHeader"
import { PresentationList } from "@/modules/property-listing/components/presentations/PresentationList"
import { getRandomImageUrl, type PresentationItem } from "@/modules/property-listing/components/presentations/presentationUtils"
import { useCreatePresentationMutation, useGetPresentationByPropertyIdQuery } from "@/redux/api/presentations/presentationsApi"
import { usePropertyData } from "@/modules/property-listing/context/usePropertyData"
import TemplatePreview  from "@/assets/images/templates_preview.svg"
import PresentationIcon from "@/assets/images/presentation_icon.svg?react"
import BlankPresentation from "@/assets/images/blank_presentation.svg?react"
import { Loader2 } from "lucide-react"
import { useNavigate } from "react-router"




const presentationSchema = z.object({
  name: z.string().min(1, "Presentation name is required"),
})

interface PresentationsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}



export function PresentationsModal({ open, onOpenChange }: PresentationsModalProps) {
  const [activeTab, setActiveTab] = useState("generated")
  const [isTemplateLibraryOpen, setIsTemplateLibraryOpen] = useState(false)
  const { propertyId, data: propertyDataValue } = usePropertyData()
  const navigate = useNavigate()


  const { data: serverPresentations, isLoading: isLoadingPresentations } = useGetPresentationByPropertyIdQuery(
    propertyId,
  )
  const presentations = useMemo<PresentationItem[]>(() => {
    return (serverPresentations || []).map(p => ({
      id: p.id,
      title: p.name,
      propertyId: p.propertyId || '',
      type: p.sourceTemplateId ? "Template Presentation" : "Custom Presentation",
      pages: 1,
      created: new Date(p.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      updated: new Date(p.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      views: p.viewCount || 0,
      thumbnail: p.thumbnailUrl || getRandomImageUrl(120, 80, p.id),
    }))
  }, [serverPresentations])

  const form = useForm<z.infer<typeof presentationSchema>>({
    resolver: zodResolver(presentationSchema),
    defaultValues: {
      name: "",
    },
  })
  

  const drafts: PresentationItem[] = [
    {
      id: "3",
      propertyId: "3",
      title: "Draft Presentation",
      type: "Draft",
      pages: 2,
      created: "Jul 20, 2025",
      updated: "Jul 20, 2025",
      views: 0,
      thumbnail: getRandomImageUrl(120, 80, "draft-3"),
    },
  ]

  const [createPresentation] = useCreatePresentationMutation()
  const [isGenerating, setIsGenerating] = useState(false)
  const [isAlertOpen, setIsAlertOpen] = useState(false)
  const [alertTitle, setAlertTitle] = useState<string>("")
  const [alertDesc, setAlertDesc] = useState<string>("")
  const [isCreatingFromScratch, setIsCreatingFromScratch] = useState(false) 
  const onSubmit = async (values: z.infer<typeof presentationSchema>) => {
    setIsCreatingFromScratch(true)
    const created = await createPresentation({ name: values.name, propertyId, idempotencyKey: crypto.randomUUID() }).unwrap()
    setIsCreatingFromScratch(false)

    form.reset()
    setActiveTab("generated")
    // Close the modal and navigate to the editor
    onOpenChange(false)
    if (created?.id) {
      navigate(`/reports?presentationId=${encodeURIComponent(created.id)}&propertyId=${encodeURIComponent(propertyId)}`)
    } else {
      navigate(`/reports`)
    }
  }

  const handleTemplateLibrary = () => {
    setIsTemplateLibraryOpen(true)
  }

  const handleTemplateLibraryBack = () => {
    setIsTemplateLibraryOpen(false)
  }

  const handleTemplateGenerate = async (templateId: string) => {
    const hydrationData = propertyDataValue
    const name = (propertyDataValue as any)?.location ? `${(propertyDataValue as any).location} Presentation` : "Generated Presentation"
    try {
      setIsGenerating(true)
      setAlertTitle("Generating presentation")
      setAlertDesc("We are creating your presentation from the template. This usually takes a few seconds.")
      setIsAlertOpen(true)
      const created = await createPresentation({ name, propertyId, sourceTemplateId: templateId, hydrationData, idempotencyKey: crypto.randomUUID() }).unwrap()
      setIsTemplateLibraryOpen(false)
      setActiveTab("generated")
      // Navigate to editor for the new presentation
      if ((created as any)?.id) {
        setAlertTitle("Presentation ready")
        setAlertDesc("Opening the editor...")
        onOpenChange(false)
        navigate(`/reports?presentationId=${encodeURIComponent((created as any).id)}&propertyId=${encodeURIComponent(propertyId)}`)
      }
    } catch (err) {
      console.error("Failed to generate from template", err)
      setAlertTitle("Generation failed")
      setAlertDesc("We couldn't generate the presentation. Please try again in a moment.")
      setIsAlertOpen(true)
    } finally {
      setIsGenerating(false)
    }
  }
 
  return (
    <>
      <Dialog open={open && !isTemplateLibraryOpen} onOpenChange={onOpenChange}>
        <DialogContent showCloseButton={false}  className="bg-card text-card-foreground min-w-[52vw] max-w-7xl max-h-[90vh] gap-0 overflow-auto p-0 rounded-[0.5rem]" style={{ scrollbarWidth: 'none' }} >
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
                <PresentationList items={presentations} isLoading={isLoadingPresentations} />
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
                  <div className="">
                    <PresentationIcon />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-lg">Presentation Templates</p>
                    <p className="text-muted-foreground text-sm mb-4">
                      Jump start with a prebuilt slide to auto-fill your data
                    </p>
                  </div>
                </div>

                {/* Template Thumbnails Grid */}
                <div className="">
                  <img src={TemplatePreview} alt="template preview" />
                </div>

                <Button onClick={handleTemplateLibrary} className="w-full">
                  Go to Template Library
                </Button>
              </div>

              {/* Blank Presentation Card */}
              <div className="border rounded-lg p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4 mb-4">
                  <BlankPresentation />
                  <div className="flex-1">
                    <p className="font-semibold text-lg">Blank Presentation</p>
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
                    <Button type="submit" className="w-full" disabled={isCreatingFromScratch} >
                      {isCreatingFromScratch ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create New Presentation"}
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
        isGenerating={isGenerating}
      />

      {/* Generation progress / result */}
      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              <span className="inline-flex items-center gap-2">
                {isGenerating && (<Loader2 className="h-4 w-4 animate-spin" />)}
                {alertTitle}
              </span>
            </AlertDialogTitle>
            <AlertDialogDescription>
              {alertDesc}
            </AlertDialogDescription>
           
          </AlertDialogHeader>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
