import { useState, useRef } from "react"
import { ChevronLeft, ChevronRight, ChevronDown, ChevronUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { cn } from "@/lib/utils"
import { PropertyDetail } from "./draggable-elements/PropertyDetail"
import { propertyDetailDragData } from "../data/data"
import { panelSections } from "../data/data"

import {
  Images,
  Zap,
  User,
  FileText,
} from "lucide-react"


export function ElementsPanel() {
  const [isExpanded, setIsExpanded] = useState(false)
  const [expandedSections, setExpandedSections] = useState<string[]>([])
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({})

  // Toggle helper is no longer used; open/close is handled inline via onOpenChange

  const handleIconClick = (sectionId: string) => {
    setIsExpanded(true)
    setActiveSection(sectionId)
    setExpandedSections((prev) => (prev.includes(sectionId) ? prev : [...prev, sectionId]))
    // Smoothly scroll the corresponding section near the top of the scroll container
    requestAnimationFrame(() => {
      const container = containerRef.current
      const target = sectionRefs.current[sectionId]
      if (container && target) {
        const containerRect = container.getBoundingClientRect()
        const targetRect = target.getBoundingClientRect()
        // Add extra offset so the trigger isn't covered by the container's top edge
        const offset = 12
        const top = container.scrollTop + (targetRect.top - containerRect.top) - offset
        container.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
      }
    })
  }

  const renderSectionContent = (sectionId: string) => {
    switch (sectionId) {
      case "property-details":
        return (
          <div className="space-y-2">
            {propertyDetailDragData.map((item) => (
              <PropertyDetail key={item.title} title={item.title} description={item.description} icon={item.icon} binding={item.binding} />
            ))}
          </div>
        )

      case "property-images":
        return (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">Upload and manage property images</p>
            <div className="grid grid-cols-2 gap-2">
              <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                <Images className="h-8 w-8 text-gray-400" />
              </div>
              <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                <Images className="h-8 w-8 text-gray-400" />
              </div>
            </div>
          </div>
        )

      case "deal-structure":
        return (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">Configure deal terms and structure</p>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Purchase Price:</span>
                <span className="font-medium">$50,000</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Down Payment:</span>
                <span className="font-medium">$10,000 (20%)</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Financing:</span>
                <span className="font-medium">$40,000</span>
              </div>
            </div>
          </div>
        )

      case "comparables":
        return (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">Recent comparable sales in the area</p>
            <div className="space-y-2">
              <div className="p-2 bg-gray-50 rounded text-sm">
                <div className="font-medium">4321 West Rose Lane</div>
                <div className="text-gray-600">$48,500 • 3 bed, 2 bath</div>
              </div>
              <div className="p-2 bg-gray-50 rounded text-sm">
                <div className="font-medium">4325 West Rose Lane</div>
                <div className="text-gray-600">$52,000 • 4 bed, 3 bath</div>
              </div>
            </div>
          </div>
        )

      case "documents":
        return (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">Property documents and contracts</p>
            <div className="space-y-2">
              <div className="flex items-center gap-2 p-2 bg-gray-50 rounded text-sm">
                <FileText className="h-4 w-4 text-gray-500" />
                <span>Purchase Agreement.pdf</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-gray-50 rounded text-sm">
                <FileText className="h-4 w-4 text-gray-500" />
                <span>Property Disclosure.pdf</span>
              </div>
            </div>
            <Button variant="outline" size="sm" className="w-full bg-transparent">
              Upload Document
            </Button>
          </div>
        )

      case "demographics":
        return (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">Area demographics and statistics</p>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Median Income:</span>
                <span className="font-medium">$65,000</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Population:</span>
                <span className="font-medium">12,450</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Avg Age:</span>
                <span className="font-medium">34 years</span>
              </div>
            </div>
          </div>
        )

      case "underwritings":
        return (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">Financial analysis and calculations</p>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Cap Rate:</span>
                <span className="font-medium">8.5%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Cash Flow:</span>
                <span className="font-medium">$425/month</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">ROI:</span>
                <span className="font-medium">12.3%</span>
              </div>
            </div>
          </div>
        )

      case "custom-blocks":
        return (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">Custom content blocks and templates</p>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm">
                Text Block
              </Button>
              <Button variant="outline" size="sm">
                Image Block
              </Button>
              <Button variant="outline" size="sm">
                Chart Block
              </Button>
              <Button variant="outline" size="sm">
                Table Block
              </Button>
            </div>
          </div>
        )

      case "logo":
        return (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">Company logo and branding</p>
            <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center">
              <Zap className="h-12 w-12 text-gray-400" />
            </div>
            <Button variant="outline" size="sm" className="w-full bg-transparent">
              Upload Logo
            </Button>
          </div>
        )

      case "signature":
        return (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">Digital signature settings</p>
            <div className="p-3 bg-gray-50 rounded-lg">
              <div className="text-sm font-medium">Frederik Johansson</div>
              <div className="text-xs text-gray-600">Licensed Real Estate Agent</div>
              <div className="text-xs text-gray-600">License #: RE123456</div>
            </div>
            <Button variant="outline" size="sm" className="w-full bg-transparent">
              Edit Signature
            </Button>
          </div>
        )

      case "profile":
        return (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">Agent profile information</p>
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                  <User className="h-5 w-5 text-gray-500" />
                </div>
                <div>
                  <div className="text-sm font-medium">Frederik Johansson</div>
                  <div className="text-xs text-gray-600">Real Estate Agent</div>
                </div>
              </div>
              <div className="text-xs text-gray-600">
                <div>Phone: (907) 555-0101</div>
                <div>Email: rrian@yandex.ru</div>
              </div>
            </div>
          </div>
        )

      default:
        return <div className="text-sm text-gray-600">Content for {sectionId} will be displayed here.</div>
    }
  }

  return (
    <div className="h-full rounded-[1rem] bg-card flex flex-row items-stretch flex-none">
      {/* Expanded Panel content on the left (when open) */}
      {isExpanded && (
        <div className="h-full w-80 bg-card flex flex-col flex-none rounded-l-lg">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Elements Panel</h2>
          </div>
          <div ref={containerRef} className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
            <div className="p-4 space-y-2">
                {panelSections.map((section) => {
                  const isOpen = expandedSections.includes(section.id)
                  const isActive = activeSection === section.id
                  return (
                    <div key={section.id} ref={(el) => { sectionRefs.current[section.id] = el }}>
                      <Collapsible open={isOpen} onOpenChange={(open) => {
                        if (open) {
                          setActiveSection(section.id)
                          setExpandedSections(prev => (prev.includes(section.id) ? prev : [...prev, section.id]))
                        } else {
                          setExpandedSections(prev => prev.filter(id => id !== section.id))
                          setActiveSection(prev => (prev === section.id ? null : prev))
                        }
                      }}>
                        <CollapsibleTrigger className="!m-0 px-4 !py-0" asChild>
                          <Button
                            variant="ghost"
                            className={cn(
                              "w-full justify-between h-12 px-0 text-muted-foreground hover:bg-accent",
                              isActive && "bg-accent"
                            )}
                            onClick={() => setActiveSection(section.id)}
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
                        {section.hasContent && (
                          <CollapsibleContent className="">
                            <Card className="!border-none !m-0 !p-0 !shadow-none">
                              <CardContent className="border-none px-4 py-2 m-0 p-0">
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

      {/* Options rail on the right - always visible */}
      <div className={cn(
        "h-full w-16 bg-card flex flex-col flex-none border-l border-gray-200 rounded-tl-[1rem]",
        isExpanded ? "rounded-r-lg" : "rounded-lg"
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
    </div>
  )
}
