import { useState } from "react"
import { ChevronLeft, ChevronRight, ChevronDown, ChevronUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { cn } from "@/lib/utils"
import {
  Home,
  Images,
  Handshake,
  Building2,
  FileText,
  BarChart3,
  Calculator,
  Archive,
  Zap,
  PenTool,
  User,
  MapPin,
  DollarSign,
  Bed,
  Bath,
  Square,
  Phone,
  Mail,
} from "lucide-react"

const panelSections = [
  {
    id: "property-details",
    icon: Home,
    label: "Property Details",
    hasContent: true,
  },
  {
    id: "property-images",
    icon: Images,
    label: "Property Images",
    hasContent: true, // Updated to show placeholder content
  },
  {
    id: "deal-structure",
    icon: Handshake,
    label: "Deal Structure",
    hasContent: true, // Updated to show placeholder content
  },
  {
    id: "comparables",
    icon: Building2,
    label: "Comparables",
    hasContent: true, // Updated to show placeholder content
  },
  {
    id: "documents",
    icon: FileText,
    label: "Documents",
    hasContent: true, // Updated to show placeholder content
  },
  {
    id: "demographics",
    icon: BarChart3,
    label: "Demographics",
    hasContent: true, // Updated to show placeholder content
  },
  {
    id: "underwritings",
    icon: Calculator,
    label: "Underwritings",
    hasContent: true, // Updated to show placeholder content
  },
  {
    id: "custom-blocks",
    icon: Archive,
    label: "Custom Blocks",
    hasContent: true, // Updated to show placeholder content
  },
  {
    id: "logo",
    icon: Zap,
    label: "Logo",
    hasContent: true, // Updated to show placeholder content
  },
  {
    id: "signature",
    icon: PenTool,
    label: "Signature",
    hasContent: true, // Updated to show placeholder content
  },
  {
    id: "profile",
    icon: User,
    label: "Profile",
    hasContent: true, // Updated to show placeholder content
  },
]

export function ElementsPanel() {
  const [isExpanded, setIsExpanded] = useState(false)
  const [expandedSections, setExpandedSections] = useState<string[]>([])

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) =>
      prev.includes(sectionId) ? prev.filter((id) => id !== sectionId) : [...prev, sectionId],
    )
  }

  const handleIconClick = (sectionId: string) => {
    setIsExpanded(true)
    setExpandedSections((prev) => (prev.includes(sectionId) ? prev : [...prev, sectionId]))
  }

  const renderSectionContent = (sectionId: string) => {
    switch (sectionId) {
      case "property-details":
        return (
          <div className="space-y-4">
            {/* Property Address */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="h-4 w-4" />
                <span className="font-medium">Property Address</span>
              </div>
              <p className="text-sm text-gray-800 pl-6">4323 West Rose Lane, Glendale TX 85301</p>
            </div>

            {/* Listings Price */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <DollarSign className="h-4 w-4" />
                <span className="font-medium">Listings Price</span>
              </div>
              <p className="text-sm text-gray-800 pl-6">$50,000</p>
            </div>

            {/* Bedrooms */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Bed className="h-4 w-4" />
                <span className="font-medium">Bedrooms</span>
              </div>
              <p className="text-sm text-gray-800 pl-6">4</p>
            </div>

            {/* Bathrooms */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Bath className="h-4 w-4" />
                <span className="font-medium">Bathrooms</span>
              </div>
              <p className="text-sm text-gray-800 pl-6">3.5</p>
            </div>

            {/* Area */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Square className="h-4 w-4" />
                <span className="font-medium">Area</span>
              </div>
              <p className="text-sm text-gray-800 pl-6">2,025 sqft</p>
            </div>

            {/* Lot */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Square className="h-4 w-4" />
                <span className="font-medium">Lot</span>
              </div>
              <p className="text-sm text-gray-800 pl-6">3,200 sqft</p>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <FileText className="h-4 w-4" />
                <span className="font-medium">Description</span>
              </div>
              <p className="text-sm text-gray-800 pl-6">Stunning Contemporary home in prime</p>
            </div>

            {/* Listing Agent */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <User className="h-4 w-4" />
                <span className="font-medium">Listing Agent</span>
              </div>
              <p className="text-sm text-gray-800 pl-6">Frederik Johansson</p>
            </div>

            {/* Agent Phone */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Phone className="h-4 w-4" />
                <span className="font-medium">Agent Phone</span>
              </div>
              <p className="text-sm text-gray-800 pl-6">(907) 555-0101</p>
            </div>

            {/* Agent Email */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Mail className="h-4 w-4" />
                <span className="font-medium">Agent Email</span>
              </div>
              <p className="text-sm text-gray-800 pl-6">rrian@yandex.ru</p>
            </div>

            {/* Comparable Sales */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Building2 className="h-4 w-4" />
                <span className="font-medium">Comparable Sales</span>
              </div>
              <p className="text-sm text-gray-800 pl-6">3 Comps</p>
            </div>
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
            <Button variant="outline" size="sm" className="w-full bg-transparent">
              Add Images
            </Button>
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
    <div className="h-full flex flex-row items-stretch flex-none">
      {/* Expanded Panel content on the left (when open) */}
      {isExpanded && (
        <div className="h-full w-80 bg-card flex flex-col flex-none rounded-l-lg">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Elements Panel</h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            <div className="p-4 space-y-2">
              {panelSections.map((section) => {
                const IconComponent = section.icon
                const isOpen = expandedSections.includes(section.id)
                return (
                  <Collapsible key={section.id} open={isOpen} onOpenChange={() => toggleSection(section.id)}>
                    <CollapsibleTrigger asChild>
                      <Button
                        variant="ghost"
                        className="w-full justify-between h-12 px-3 text-gray-700 hover:bg-gray-50"
                      >
                        <div className="flex items-center gap-3">
                          <IconComponent className="h-5 w-5 text-gray-500" />
                          <span className="font-medium">{section.label}</span>
                        </div>
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4 text-gray-400" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-gray-400" />
                        )}
                      </Button>
                    </CollapsibleTrigger>
                    {section.hasContent && (
                      <CollapsibleContent className="mt-2">
                        <Card className="border-gray-200">
                          <CardContent className="p-4">
                            {renderSectionContent(section.id)}
                          </CardContent>
                        </Card>
                      </CollapsibleContent>
                    )}
                  </Collapsible>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Options rail on the right - always visible */}
      <div className={cn(
        "h-full w-16 bg-card flex flex-col flex-none border-l border-gray-200",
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

        <div className="flex-1 flex flex-col gap-1 px-2 py-4">
          {panelSections.map((section) => {
            const IconComponent = section.icon
            return (
              <Button
                key={section.id}
                variant="ghost"
                size="sm"
                className="h-12 w-12 p-0 text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                onClick={() => handleIconClick(section.id)}
                title={section.label}
              >
                <IconComponent className="h-5 w-5" />
              </Button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
