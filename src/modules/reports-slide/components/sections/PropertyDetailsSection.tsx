import React, { useMemo } from 'react'
import { PropertyDetail } from "../draggable-elements/PropertyDetail"
import { mapLabel, getIcon, isHiddenField } from '../utils/propertyFieldMapping'
import { formatValue } from "@/modules/reports-slide/utils/lib/utils"

interface PropertyDetailsSectionProps {
  propertyData: any
}

type DetailItem = { 
  title: string
  description?: string | number
  icon: React.ReactNode
  binding?: string 
}

/**
 * Utility to convert snake_case or camelCase to Title Case
 */
const toTitleCase = (key: string) =>
  key
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/^\w/, (c) => c.toUpperCase())
    .replace(/\b\w/g, (c) => c.toUpperCase())

export function PropertyDetailsSection({ propertyData }: PropertyDetailsSectionProps) {
  const generatedPropertyItems = useMemo<DetailItem[]>(() => {
    const items: DetailItem[] = []
    if (!propertyData) return items
    
    const addItem = (label: string, val: any, binding: string) => {
      if (isHiddenField(binding)) return
      const formatted = formatValue(val)
      if (formatted === undefined) return
      items.push({ 
        title: mapLabel(binding, label), 
        description: formatted as any, 
        icon: getIcon(binding), 
        binding 
      })
    }
    
    const skipKeys = new Set(['images'])
    
    // Top-level primitives
    Object.entries(propertyData as any).forEach(([k, v]) => {
      if (skipKeys.has(k)) return
      if (v == null) return
      if (typeof v === 'object') return
      if (/id$/i.test(k)) return
      if (k === 'createdAt' || k === 'updatedAt') return
      addItem(toTitleCase(k), v, `property.${k}`)
    })
    
    // propertyDetails
    const pd = (propertyData as any).propertyDetails || (propertyData as any).property_details
    if (pd && typeof pd === 'object') {
      Object.entries(pd).forEach(([k, v]) => {
        if (v == null || v === '') return
        addItem(`Property Details: ${toTitleCase(k)}`, v, `property.propertyDetails.${k}`)
      })
    }
    
    // additionalInfo (interior, utilityDetails, others)
    const ai = (propertyData as any).additionalInfo || (propertyData as any).additional_info
    if (ai && typeof ai === 'object') {
      const addNested = (groupKey: string, obj: any, prefix: string) => {
        if (!obj || typeof obj !== 'object') return
        Object.entries(obj).forEach(([k, v]) => {
          if (v == null || v === '' || (Array.isArray(v) && v.length === 0)) return
          addItem(`${toTitleCase(groupKey)}: ${toTitleCase(k)}`, v, `property.${prefix}.${k}`)
        })
      }
      addNested('Interior', ai.interior, 'additionalInfo.interior')
      addNested('Utility Details', ai.utilityDetails, 'additionalInfo.utilityDetails')
      addNested('Others', ai.others, 'additionalInfo.others')
    }
    
    return items
  }, [propertyData])

  return (
    <div className="space-y-2">
      {generatedPropertyItems.length > 0 ? (
        generatedPropertyItems.map((it, idx) => (
          <PropertyDetail
            key={`${it.binding || it.title}-${idx}`}
            title={it.title}
            description={(it.description as any) ?? "—"}
            icon={it.icon}
            binding={it.binding}
          />
        ))
      ) : (
        <div className="text-sm text-muted-foreground px-1 py-2">
          No property details with values available.
        </div>
      )}
    </div>
  )
}
