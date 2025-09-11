import React from 'react'
import { DealStructureItem } from '../draggable-elements/DealStructureItem'
import { buildDealStructureItems } from '../utils/dealStructureMapping'
import DealStructureIcon from '@/assets/icons/invoice_ds.svg?react'

interface DealStructureSectionProps {
  dealStructureApi: any
}

export function DealStructureSection({ dealStructureApi }: DealStructureSectionProps) {
  const ds = (dealStructureApi?.data?.dealStructure || null) as any
  const items = buildDealStructureItems(ds)

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        {items.length === 0 ? (
          <div className="text-sm text-muted-foreground px-1 py-2">
            No deal structure values available.
          </div>
        ) : (
          items.map((row) => (
            <DealStructureItem
              key={row.binding}
              label={row.label}
              value={row.value}
              binding={row.binding}
              weight={row.weight}
              icon={<DealStructureIcon />}
            />
          ))
        )}
      </div>
    </div>
  )
}
