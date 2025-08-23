import { Bath, Bed, DollarSign, House, MapPin, PenTool, Square, User, Zap, BarChart3, Calculator, Archive, FileText, Building2, Handshake, Images, Home } from "lucide-react"


export const propertyDetailDragData = [
  {
    title: "Property Address",
    description: "4323 West Rose Lane, Glendale TX 85301",
    icon: <MapPin className="h-4 w-4" />,
    binding: "property.address.full",
  },
  {
    title: "Listings Price",
    description: "$50,000",
    icon: <DollarSign className="h-4 w-4" />,
    binding: "property.price",
  },
  {
    title: "Bedrooms",
    description: "4",
    icon: <Bed className="h-4 w-4" />,
    binding: "property.bedrooms",
  },
  {
    title: "Bathrooms",
    description: "3.5",
    icon: <Bath className="h-4 w-4" />,
    binding: "property.bathrooms",
  },
  {
    title: "Area",
    description: "2,025 sqft",
    icon: <Square className="h-4 w-4" />,
    binding: "property.squareFeet",
  },
  {
    title: "Lot",
    description: "3,200 sqft",
    icon: <Square className="h-4 w-4" />,
    binding: "property.lotSize",
  },
  {
    title: "Description",
    description: "Stunning Contemporary home in prime",
    icon: <House className="h-4 w-4" />,
    binding: "property.description",
  },
  {
    title: "Listing Agent",
    description: "Frederik Johansson",
    icon: <House className="h-4 w-4" />,
    binding: "property.contactInfo.name",
  },
  {
    title: "Agent Phone",
    description: "(907) 555-0101",
    icon: <House className="h-4 w-4" />,
    binding: "property.contactInfo.phone",
  },
  {
    title: "Agent Email",
    description: "rrian@yandex.ru",
    icon: <House className="h-4 w-4" />,
    binding: "property.contactInfo.email",
  },
  {
    title: "Comparable Sales",
    description: "3 Comps",
    icon: <House className="h-4 w-4" />,
    binding: "property.comparables.count",
  },
]

export const panelSections = [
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
  