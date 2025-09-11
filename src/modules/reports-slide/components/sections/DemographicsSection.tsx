import React from 'react'
import { setDragData } from "../dnd/payload"
import { useDemographicData, DemographicCharts, RaceDistribution, PopulationPyramid } from "@/modules/property-listing/components/demographic"
import { useDemographicPreviews } from '../hooks/useDemographicPreviews'
import { renderHomeValueCard, renderRentCard, renderIncomeCard, renderUnemploymentCard } from '../utils/demographicChartRenderers'

export function DemographicsSection() {
  const { data: demoData } = useDemographicData()
  const { demoPreviews, ensurePreview } = useDemographicPreviews()

  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-600">Drag a chart or stat to the canvas</p>
      <div className="space-y-2">
        {!demoData && (
          <div className="text-xs text-muted-foreground px-1 py-2">
            Demographic data is not available for this property.
          </div>
        )}
        
        <div
          className="border border-border rounded-[0.5rem] p-2 cursor-grab active:cursor-grabbing select-none overflow-hidden"
          draggable
          onMouseEnter={async () => { 
            if (demoData && !demoPreviews['homeValue']) {
              await ensurePreview('homeValue', () => renderHomeValueCard(demoData as any)) 
            }
          }}
          onDragStart={async (e) => {
            if (!demoData) return
            const src = demoPreviews['homeValue'] || await ensurePreview('homeValue', () => renderHomeValueCard(demoData as any))
            setDragData(e, { kind: 'element', element: { type: 'image', src, alt: 'Median Home Value', defaultSize: { width: 0.5, height: 0.26 } } })
          }}
          title="Drag card to canvas"
        >
          <div className="text-xs text-gray-600 mb-1">Median Home Value</div>
          {demoPreviews['homeValue'] ? (
            <img src={demoPreviews['homeValue']} alt="homeValue" className="w-full h-auto rounded" />
          ) : (
            <div className="bg-gray-100 h-24 rounded" />
          )}
        </div>
        
        <div
          className="border border-border rounded-[0.5rem] p-2 cursor-grab active:cursor-grabbing select-none overflow-hidden"
          draggable
          onMouseEnter={async () => { 
            if (demoData && !demoPreviews['rent']) {
              await ensurePreview('rent', () => renderRentCard(demoData as any)) 
            }
          }}
          onDragStart={async (e) => {
            if (!demoData) return
            const src = demoPreviews['rent'] || await ensurePreview('rent', () => renderRentCard(demoData as any))
            setDragData(e, { kind: 'element', element: { type: 'image', src, alt: 'Median Rent', defaultSize: { width: 0.5, height: 0.26 } } })
          }}
          title="Drag card to canvas"
        >
          <div className="text-xs text-gray-600 mb-1">Median Rent</div>
          {demoPreviews['rent'] ? (
            <img src={demoPreviews['rent']} alt="rent" className="w-full h-auto rounded" />
          ) : (
            <div className="bg-gray-100 h-24 rounded" />
          )}
        </div>
        
        <div
          className="border border-border rounded-[0.5rem] p-2 cursor-grab active:cursor-grabbing select-none overflow-hidden"
          draggable
          onMouseEnter={async () => { 
            if (demoData && !demoPreviews['income']) {
              await ensurePreview('income', () => renderIncomeCard(demoData as any)) 
            }
          }}
          onDragStart={async (e) => {
            if (!demoData) return
            const src = demoPreviews['income'] || await ensurePreview('income', () => renderIncomeCard(demoData as any))
            setDragData(e, { kind: 'element', element: { type: 'image', src, alt: 'Income Distribution', defaultSize: { width: 0.6, height: 0.3 } } })
          }}
          title="Drag card to canvas"
        >
          <div className="text-xs text-gray-600 mb-1">Income Distribution</div>
          {demoPreviews['income'] ? (
            <img src={demoPreviews['income']} alt="income" className="w-full h-auto rounded" />
          ) : (
            <div className="bg-gray-100 h-24 rounded" />
          )}
        </div>
        
        <div
          className="border border-border rounded-[0.5rem] p-2 cursor-grab active:cursor-grabbing select-none overflow-hidden"
          draggable
          onMouseEnter={async () => { 
            if (demoData && !demoPreviews['unemployment']) {
              await ensurePreview('unemployment', () => renderUnemploymentCard(demoData as any)) 
            }
          }}
          onDragStart={async (e) => {
            if (!demoData) return
            const src = demoPreviews['unemployment'] || await ensurePreview('unemployment', () => renderUnemploymentCard(demoData as any))
            setDragData(e, { kind: 'element', element: { type: 'image', src, alt: 'Unemployment Rate', defaultSize: { width: 0.5, height: 0.26 } } })
          }}
          title="Drag card to canvas"
        >
          <div className="text-xs text-gray-600 mb-1">Unemployment Rate</div>
          {demoPreviews['unemployment'] ? (
            <img src={demoPreviews['unemployment']} alt="unemployment" className="w-full h-auto rounded" />
          ) : (
            <div className="bg-gray-100 h-24 rounded" />
          )}
        </div>
        
        <div
          className="border border-border rounded-[0.5rem] p-2 cursor-grab active:cursor-grabbing select-none overflow-hidden"
          draggable
          onMouseEnter={async () => { 
            if (demoData && !demoPreviews['trend']) {
              await ensurePreview('trend', () => <DemographicCharts data={demoData} />) 
            }
          }}
          onDragStart={async (e) => {
            if (!demoData) return
            const src = demoPreviews['trend'] || await ensurePreview('trend', () => <DemographicCharts data={demoData} />)
            setDragData(e, { kind: 'element', element: { type: 'image', src, alt: 'All Demographics Chart', defaultSize: { width: 0.6, height: 0.35 } } })
          }}
          title="Drag chart to canvas"
        >
          <div className="text-xs text-gray-600 mb-1">All Demographics Chart</div>
          {demoPreviews['trend'] ? (
            <img src={demoPreviews['trend']} alt="trend" className="w-full h-auto rounded" />
          ) : (
            <div className="bg-gray-100 h-24 rounded" />
          )}
        </div>
        
        <div
          className="border border-border rounded-[0.5rem] p-2 cursor-grab active:cursor-grabbing select-none overflow-hidden"
          draggable
          onMouseEnter={async () => { 
            if (demoData && !demoPreviews['race']) {
              await ensurePreview('race', () => <RaceDistribution data={demoData} />) 
            }
          }}
          onDragStart={async (e) => {
            if (!demoData) return
            const src = demoPreviews['race'] || await ensurePreview('race', () => <RaceDistribution data={demoData} />)
            setDragData(e, { kind: 'element', element: { type: 'image', src, alt: 'Population by Race', defaultSize: { width: 0.5, height: 0.32 } } })
          }}
          title="Drag chart to canvas"
        >
          <div className="text-xs text-gray-600 mb-1">Population by Race</div>
          {demoPreviews['race'] ? (
            <img src={demoPreviews['race']} alt="race" className="w-full h-auto rounded" />
          ) : (
            <div className="bg-gray-100 h-24 rounded" />
          )}
        </div>
        
        <div
          className="border border-border rounded-[0.5rem] p-2 cursor-grab active:cursor-grabbing select-none overflow-hidden"
          draggable
          onMouseEnter={async () => { 
            if (demoData && !demoPreviews['age']) {
              await ensurePreview('age', () => <PopulationPyramid data={demoData} />) 
            }
          }}
          onDragStart={async (e) => {
            if (!demoData) return
            const src = demoPreviews['age'] || await ensurePreview('age', () => <PopulationPyramid data={demoData} />)
            setDragData(e, { kind: 'element', element: { type: 'image', src, alt: 'Population by Age', defaultSize: { width: 0.58, height: 0.38 } } })
          }}
          title="Drag chart to canvas"
        >
          <div className="text-xs text-gray-600 mb-1">Population by Age</div>
          {demoPreviews['age'] ? (
            <img src={demoPreviews['age']} alt="age" className="w-full h-auto rounded" />
          ) : (
            <div className="bg-gray-100 h-24 rounded" />
          )}
        </div>
      </div>
    </div>
  )
}
