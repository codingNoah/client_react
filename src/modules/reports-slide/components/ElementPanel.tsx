import { useEffect } from "react"
import { ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Expand, Shrink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { cn } from "@/lib/utils"
import { panelSections } from "../data/data"
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, BarElement, RadialLinearScale } from 'chart.js'
import { usePropertyData } from "@/modules/property-listing/context/usePropertyData"
import { useGetPropertyDealStructureQuery } from "@/redux/api/property/propertyApi"
import { usePropertyDocumentsContext } from '@/modules/property-listing/context/PropertyDocumentsContext'

// Import modularized components and hooks
import { usePanelState } from './hooks/usePanelState'
import { ComparablesPanel } from './panels/ComparablesPanel'
import { PropertyDetailsSection } from './sections/PropertyDetailsSection'
import { PropertyImagesSection } from './sections/PropertyImagesSection'
import { DealStructureSection } from './sections/DealStructureSection'
import { DocumentsSection } from './sections/DocumentsSection'
import { DemographicsSection } from './sections/DemographicsSection'
import { UnderwritingsSection, CustomBlocksSection, LogoSection, SignatureSection, ProfileSection } from './sections/OtherSections'



export function ElementsPanel() {
  // Use custom hook for panel state management
  const {
    isExpanded,
    setIsExpanded,
    panelWidth,
    panelPreviousWidth,
    expandedSections,
    setExpandedSections,
    activeSection,
    setActiveSection,
    containerRef,
    sectionRefs,
    handleToggle,
    handleIconClick,
  } = usePanelState()

  function removePxAddValueAttachPx(value: string, addValue: number) {
    return parseFloat(value.replace('px', '')) + addValue + 'px'
  }

  // Use shared property data hook
  const { propertyId, data: propertyData, getPreviews, imagePreviews: previews } = usePropertyData() as any
  const { data: dealStructureApi } = useGetPropertyDealStructureQuery(propertyId, { skip: !propertyId }) as any
  const {
    startFetching: startDocsFetch,
    categories: documentCategories,
    loading: docsLoading,
    fetching: docsFetching,
  } = usePropertyDocumentsContext();

  // Ensure previews are fetched on mount and when property changes or panel reopens
  useEffect(() => { try { getPreviews?.() } catch {} }, [getPreviews, propertyId])
  useEffect(() => {
    if (isExpanded) {
      try { getPreviews?.() } catch {}
    }
  }, [isExpanded, getPreviews, propertyId])
  // Start documents fetch when user expands panel or opens Documents
  useEffect(() => {
    if (isExpanded && (activeSection === 'documents' || activeSection === null)) {
      try { startDocsFetch() } catch {}
    }
  }, [isExpanded, activeSection, startDocsFetch])


  // Register Chart.js elements (guarded to avoid duplicate registration)
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  if (!(window as any).__reiChartsRegistered) {
    try {
      ChartJS.register(
        CategoryScale,
        LinearScale,
        PointElement,
        LineElement,
        Title,
        Tooltip,
        Legend,
        ArcElement,
        BarElement,
        RadialLinearScale,
      )
      try { (ChartJS as any).defaults.devicePixelRatio = 2 } catch {}
      ;(window as any).__reiChartsRegistered = true
    } catch {}
  }

  // Helper: sticky section header for CollapsibleTrigger
  function StickyCollapsibleTrigger({ children }: { children: React.ReactNode }) {
    return (
      <div
        className="sticky top-0 z-10 bg-card"
        style={{
          // borderBottom: '1px solid var(--border)',
        }}
      >
        {children}
      </div>
    )
  }

  const renderSectionContent = (sectionId: string) => {
    switch (sectionId) {
      case "property-details":
        return <PropertyDetailsSection propertyData={propertyData} />
      case "property-images":
        return <PropertyImagesSection propertyData={propertyData} previews={previews} />
      case "deal-structure":
        return <DealStructureSection dealStructureApi={dealStructureApi} />
      case "comparables":
        return <ComparablesPanel propertyId={propertyId} propertyData={propertyData} />
      case "documents":
        return <DocumentsSection 
          docsLoading={docsLoading} 
          docsFetching={docsFetching} 
          documentCategories={documentCategories} 
        />
      case "demographics":
        return <DemographicsSection />
      case "underwritings":
        return <UnderwritingsSection />
      case "custom-blocks":
        return <CustomBlocksSection />
      case "logo":
        return <LogoSection />
      case "signature":
        return <SignatureSection />
      case "profile":
        return <ProfileSection />
      default:
        return <div className="text-sm text-gray-600">Content for {sectionId} will be displayed here.</div>
    }
  }


  return (
    <div className="h-full rounded-[1rem] bg-card flex flex-row items-stretch flex-none">
      {isExpanded && (
        <div className="h-full bg-card flex flex-col flex-none rounded-l-lg">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Elements Panel</h2>
            <div className="flex items-center gap-2">
              {parseFloat(panelWidth) > parseFloat(panelPreviousWidth) && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  title="Shrink width"
                  onClick={handleToggle}
                >
                  <Shrink className="h-4 w-4 text-muted-foreground" />
                </Button>
              )}
              {parseFloat(panelWidth) <= parseFloat(panelPreviousWidth) && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  title="Increase width"
                  onClick={handleToggle}
                >
                  <Expand className="h-4 w-4 text-muted-foreground" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                title="Collapse"
                onClick={() => setIsExpanded(false)}
              >
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </Button>
            </div>
          </div>
          <div
            ref={containerRef}
            className="flex-1 overflow-y-auto"
            style={{
              scrollbarWidth: 'none',
              width: panelWidth > panelPreviousWidth ? removePxAddValueAttachPx(panelWidth, 100) : removePxAddValueAttachPx(panelWidth, - 100),
              transition: 'width 0.2s cubic-bezier(.4,1,.4,1)',
              minWidth: '20vw',
              maxWidth: '50vw',
            }}
          >
            <div className="p-4 space-y-2">
              {panelSections.map((section) => {
                const isOpen = expandedSections.includes(section.id)
                const isActive = activeSection === section.id
                return (
                  <div key={section.id} ref={(el) => { sectionRefs.current[section.id] = el }}>
                    <Collapsible open={isOpen} onOpenChange={(open) => {
                      if (open) {
                        setActiveSection(section.id)
                        setExpandedSections([section.id])
                      } else {
                        setExpandedSections([])
                        setActiveSection(prev => (prev === section.id ? null : prev))
                      }
                    }}>
                      <StickyCollapsibleTrigger>
                        <CollapsibleTrigger className="!m-0 px-4 !py-0 border-b border-border" asChild>
                          <Button
                            variant="ghost"
                            className={cn(
                              "w-full justify-between h-12 px-0 text-muted-foreground hover:bg-accent",
                              isActive && "bg-accent"
                            )}
                            onClick={() => {
                              setActiveSection(section.id)
                              setExpandedSections([section.id])
                            }}
                          >
                            <div className="flex items-center gap-3">
                              {section.icon}
                              <span className="font-medium">{section.label}</span>
                            </div>
                            {isOpen ? (
                              <ChevronUp className="h-4 w-4 text-muted-foreground" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-muted-foreground" />
                            )}
                          </Button>
                        </CollapsibleTrigger>
                      </StickyCollapsibleTrigger>
                      {section.hasContent && (
                        <CollapsibleContent className="">
                          <Card className="!border-none !m-0 !p-0 !shadow-none">
                            <CardContent className="border-none px-4 py-2 !my-2 m-0 p-0">
                              {renderSectionContent(section.id)}
                            </CardContent>
                          </Card>
                        </CollapsibleContent>
                      )}
                    </Collapsible>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {!isExpanded && (
        <div className={cn(
          "h-full w-16 bg-card flex flex-col flex-none border-l border-gray-200 rounded-tl-[1rem]",
          "rounded-lg"
        )}>
          <Button
            variant="ghost"
            size="sm"
            className="h-12 w-12 m-2 p-0"
            onClick={() => setIsExpanded(prev => !prev)}
            title={isExpanded ? "Collapse" : "Expand"}
          >
            {isExpanded ? (
              <ChevronRight className="h-4 w-4 text-gray-500" />
            ) : (
              <ChevronLeft className="h-4 w-4 text-gray-500" />
            )}
          </Button>

          <div className="flex-1 flex flex-col gap-4 px-2 py-4">
            {panelSections.map((section) => {
              const isActive = activeSection === section.id
              return (
                <span key={section.id} 
                  className={cn(
                    "flex items-center justify-center hover:bg-gray-100 p-2 rounded-lg cursor-pointer transition-colors",
                    isActive && "bg-blue-100 text-blue-600"
                  )}
                  onClick={() => handleIconClick(section.id)}
                  title={section.label}
                >
                  {section.icon}
                </span>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
