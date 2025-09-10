import type { ReactNode } from 'react'
import { FileText, MapPin, Bed, Bath, Square, Ruler, Info, Home } from 'lucide-react'

// Central place to control label/icon overrides and hidden fields

const NAME_OVERRIDES: Record<string, string> = {
  'property.location': 'Address',
  'property.street': 'Street',
  'property.city': 'City',
  'property.state': 'State',
  'property.zipCode': 'Zip Code',
  'property.propertySize': 'Square Feet',
  'property.lotSize': 'Lot Size',
  'property.bedrooms': 'Bedrooms',
  'property.bathrooms': 'Bathrooms',

  // Property Details
  'property.propertyDetails.apn': 'APN',
  'property.propertyDetails.hoaDues': 'HOA Dues',
  'property.propertyDetails.hoaDuesFrequency': 'HOA Frequency',
  'property.propertyDetails.legalDescription': 'Legal Description',
  'property.propertyDetails.subdivisionName': 'Subdivision',
  'property.propertyDetails.waterType': 'Water Type',
  'property.propertyDetails.wasteType': 'Waste Type',
  'property.propertyDetails.electricSupply': 'Electric Supply',

  // Additional Info
  'property.additionalInfo.interior.appliances': 'Appliances',
  'property.additionalInfo.interior.basement': 'Basement',
  'property.additionalInfo.interior.flooring': 'Flooring',
  'property.additionalInfo.utilityDetails.cooling': 'Cooling',
  'property.additionalInfo.utilityDetails.heating': 'Heating',
  'property.additionalInfo.utilityDetails.heatingFuel': 'Heating Fuel',
  'property.additionalInfo.others.indoorFeatures': 'Indoor Features',
  'property.additionalInfo.others.exteriorMaterial': 'Exterior Material',
  'property.additionalInfo.others.roofAge': 'Roof Age',
  'property.additionalInfo.others.foundation': 'Foundation',
}

const ICON_OVERRIDES: Record<string, ReactNode> = {
  'property.location': <MapPin className="h-4 w-4" />,
  'property.bedrooms': <Bed className="h-4 w-4" />,
  'property.bathrooms': <Bath className="h-4 w-4" />,
  'property.propertySize': <Square className="h-4 w-4" />,
  'property.lotSize': <Ruler className="h-4 w-4" />,
  'property.propertyDetails.apn': <Info className="h-4 w-4" />,
  'property.propertyDetails.legalDescription': <Info className="h-4 w-4" />,
  'property.additionalInfo.interior.appliances': <Home className="h-4 w-4" />,
}

// Add keys here to hide them from the panel entirely
const HIDDEN_FIELDS = new Set<string>([
  'property.propertyID',
  'property.userID',
  'property.images',
  'property.createdAt',
  'property.updatedAt',
  'property.street',
  'property.city',
  'property.state',
  'property.zipCode',
])

export function isHiddenField(binding: string): boolean {
  return HIDDEN_FIELDS.has(binding)
}

export function mapLabel(binding: string, fallback: string): string {
  return NAME_OVERRIDES[binding] ?? fallback
}

export function getIcon(binding: string): ReactNode {
  return ICON_OVERRIDES[binding] ?? <FileText className="h-4 w-4" />
}

export function isValueEmpty(value: any): boolean {
  if (value == null) return true
  if (Array.isArray(value)) return value.filter(Boolean).length === 0
  if (typeof value === 'string') return value.trim().length === 0
  return false
}



