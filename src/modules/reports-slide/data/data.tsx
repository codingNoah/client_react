import { Bath, Bed, DollarSign, House, MapPin, Square } from "lucide-react"
import Comparables from "@/assets/reports_slide_icons/comparables.svg?react"
import DealStructure from "@/assets/reports_slide_icons/deal_structure.svg?react"
import PropertyImages from "@/assets/reports_slide_icons/images.svg?react"
import PropertyDetails from "@/assets/reports_slide_icons/property_details.svg?react"
import Documents from "@/assets/reports_slide_icons/document.svg?react"
import Demographics from "@/assets/reports_slide_icons/demographics.svg?react"
import Underwritings from "@/assets/reports_slide_icons/underwritings.svg?react"
import CustomBlocks from "@/assets/reports_slide_icons/custom_blocks.svg?react"
import Logo from "@/assets/reports_slide_icons/logo.svg?react"
import Signature from "@/assets/reports_slide_icons/signature.svg?react"
import Credibility from "@/assets/reports_slide_icons/credibility.svg?react"
import Offers from "@/assets/reports_slide_icons/offers.svg?react"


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
      icon: <PropertyDetails className="h-6 w-6" />,
      label: "Property Details",
      hasContent: true,
    },
    {
      id: "property-images",
      icon: <PropertyImages className="h-6 w-6" />,
      label: "Property Images",
      hasContent: true, // Updated to show placeholder content
    },
    {
      id: "deal-structure",
      icon: <DealStructure className="h-6 w-6" />,
      label: "Deal Structure",
      hasContent: true, // Updated to show placeholder content
    },
    {
      id: "comparables",
      icon: <Comparables className="h-6 w-6" />,
      label: "Comparables",
      hasContent: true, // Updated to show placeholder content
    },
    {
      id: "documents",
      icon: <Documents className="h-6 w-6" />,
      label: "Documents",
      hasContent: true, // Updated to show placeholder content
    },
    {
      id: "demographics",
      icon: <Demographics className="h-6 w-6" />,
      label: "Demographics",
      hasContent: true, // Updated to show placeholder content
    },
    {
      id: "underwritings",
      icon: <Underwritings className="h-6 w-6" />,
      label: "Underwritings",
      hasContent: true, // Updated to show placeholder content
    },
    {
      id: "custom-blocks",
      icon: <CustomBlocks className="h-6 w-6" />,
      label: "Custom Blocks",
      hasContent: true, // Updated to show placeholder content
    },
    {
      id: "logo",
      icon: <Logo className="h-6 w-6" />,
      label: "Logo",
      hasContent: true, // Updated to show placeholder content
    },
    {
      id: "signature",
      icon: <Signature className="h-6 w-6" />,
      label: "Signature",
      hasContent: true, // Updated to showplaceholder content
    },
    
    {
      id: "credibility",
      icon: <Credibility className="h-6 w-6" />,
      label: "Credibility",
      hasContent: true, // Updated to show placeholder content
    },

    {
      id: "offers",
      icon: <Offers className="h-6 w-6" />,
      label: "Offers",
      hasContent: true, // Updated to show placeholder content
    }
  ]
  