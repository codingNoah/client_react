import { useState, useRef, useMemo, useEffect } from "react"
import { ChevronLeft, ChevronRight, ChevronDown, ChevronUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent } from "@/components/ui/card"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { cn } from "@/lib/utils"
import { PropertyDetail } from "./draggable-elements/PropertyDetail"
import { panelSections } from "../data/data"

import { Zap, User, FileText, Expand, Shrink } from "lucide-react"
import { setDragData } from "./dnd/payload"
import { usePropertyData } from "@/modules/property-listing/context/usePropertyData"
import { useDemographicData, DemographicCharts, RaceDistribution, PopulationPyramid } from "@/modules/property-listing/components/demographic"
import type { DemographicData } from "@/modules/property-listing/components/demographic"
import { formatCurrency, getBurdenChartData, getBurdenChartOptions, getIncomeChartData, getIncomeChartOptions, getUnemploymentGaugeData, getUnemploymentGaugeOptions } from "@/modules/property-listing/components/demographic"
import { Doughnut, Bar } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, BarElement, RadialLinearScale } from 'chart.js'
import { createRoot } from "react-dom/client"
import { useGetPropertyDealStructureQuery } from "@/redux/api/property/propertyApi"
import { mapLabel, getIcon, isHiddenField } from './utils/propertyFieldMapping'
import { formatValue } from "@/modules/reports-slide/utils/lib/utils"
import { buildDealStructureItems } from './utils/dealStructureMapping'
import DealStructureIcon from '@/assets/icons/invoice_ds.svg?react'
import { usePropertyDocumentsContext } from '@/modules/property-listing/context/PropertyDocumentsContext'
import { DocumentItem } from './draggable-elements/DocumentItem'
import { DealStructureItem } from './draggable-elements/DealStructureItem'

export function ElementsPanel() {
  const [isExpanded, setIsExpanded] = useState(false)
  const [panelWidth, setPanelWidth] = useState<string>("100%")
  const [panelPreviousWidth, setpanelPreviousWidth] = useState<string>("100%")
  const isInital = useRef(true)
  const [expandedSections, setExpandedSections] = useState<string[]>([])
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({})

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

  // --- REWRITE: propertyImages now stores array of {src, s3Key} objects ---
  let propertyImages: Array<{ src: string, s3Key?: string }> = []
  let isLoadingImages = false
  if (previews && Array.isArray(previews)) {
    isLoadingImages = previews.some((p: any) => p?.status === 'loading')
    const base = (import.meta as any).env?.VITE_PRESENTATIONS_API_BASE_URL
    propertyImages = previews
      .filter((p: any) => p?.status === 'ready' && ((p?.previewUrl || p?.downloadUrl) || (base && (p?.s3Key || p?.s3_key))))
      .map((p: any) => ({
        src: p.previewUrl || p.downloadUrl || (base && (p.s3Key || p.s3_key) ? `${base}/redirect-file/${p.s3Key || p.s3_key}` : ''),
        s3Key: p.s3Key || p.s3_key || p.downloadUrl || p.previewUrl
      }))
  }
  // Fallback: if no previews resolved yet, show any direct URLs on the property
  if ((propertyImages?.length ?? 0) === 0 && Array.isArray(propertyData?.images)) {
    try {
      propertyImages = (propertyData.images as any[])
        .map((img: any) => ({
          src: img?.url,
          s3Key: img?.s3Key || img?.s3_key || img?.url
        }))
        .filter((img: any) => !!img.src)
    } catch {}
  }
  // If we have images listed on the property but previews array not yet populated, show loading state
  if (!isLoadingImages && (!previews || previews.length === 0) && Array.isArray((propertyData as any)?.images) && ((propertyData as any)?.images?.length || 0) > 0) {
    isLoadingImages = true
  }

  const readyImages = useMemo(() => (propertyImages || []).filter(img => !!img.src), [propertyImages])

  const { data: demoData } = useDemographicData()
  const [demoPreviews, setDemoPreviews] = useState<Record<string, string>>({})
  const ensurePreview = async (key: string, factory: () => React.ReactElement) => {
    if (demoPreviews[key]) return demoPreviews[key]
    const { default: html2canvas } = await import('html2canvas')
    const container = document.createElement('div')
    container.style.position = 'fixed'
    container.style.left = '-99999px'
    container.style.top = '-99999px'
    container.style.width = '800px'
    container.style.height = '400px'
    container.style.background = '#ffffff'
    container.style.padding = '12px'
    document.body.appendChild(container)
    const wrapper = document.createElement('div')
    wrapper.style.width = '100%'
    wrapper.style.height = '100%'
    container.appendChild(wrapper)
    const offscreenRoot = createRoot(wrapper)
    offscreenRoot.render(factory())
    // give Chart.js time to render
    await new Promise((r) => setTimeout(r, 700))
    try {
      const hasCanvas = !!wrapper.querySelector('canvas')
      const canvas = await html2canvas(container, {
        backgroundColor: '#ffffff',
        scale: 2,
        useCORS: true,
        allowTaint: true,
        // Chart.js content inside <canvas> often renders blank with foreignObjectRendering
        foreignObjectRendering: hasCanvas ? false : true,
      })
      const dataUrl = canvas.toDataURL('image/png', 1.0)
      setDemoPreviews((prev) => ({ ...prev, [key]: dataUrl }))
      return dataUrl
    } catch {
      // fall back to a blank image to avoid white flash without crashing
      const fallback = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHWgK5r8w6owAAAABJRU5ErkJggg=='
      setDemoPreviews((prev) => ({ ...prev, [key]: fallback }))
      return fallback
    } finally {
      offscreenRoot.unmount()
      document.body.removeChild(container)
    }
  }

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

  const renderHomeValueCard = (data: DemographicData) => {
    const ownerData = getBurdenChartData(data as any, true, false)
    const options = {
      ...getBurdenChartOptions(false) as any,
      animation: { duration: 0 },
      events: [],
      responsive: true,
      maintainAspectRatio: false,
    }
    return (
      <div className="rounded-2xl border border-[#ECEDF3] p-3 w-[640px] h-[360px] bg-white">
        <div className="text-[#121521] text-lg font-medium mb-2">Median Home Value</div>
        <div className="flex items-center gap-6">
          <div className="text-[#121521] text-xl font-medium">{formatCurrency((data as any).housing_data.costs.median_home_value)}</div>
          <div className="relative w-[160px] h-[160px]">
            <Doughnut data={ownerData as any} options={options as any} />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center text-sm text-[#2c3e50]">
              Owner<br />
              {(data as any).housing_data.costs.owner_cost_burden}%
            </div>
          </div>
          <div className="text-green-600">↑ {((data as any).housing_data.costs.median_home_percentage_increase || 0).toFixed(1)}%</div>
        </div>
      </div>
    )
  }

  const renderRentCard = (data: DemographicData) => {
    const renterData = getBurdenChartData(data as any, false, false)
    const options = {
      ...getBurdenChartOptions(false) as any,
      animation: { duration: 0 },
      events: [],
      responsive: true,
      maintainAspectRatio: false,
    }
    return (
      <div className="rounded-2xl border border-[#ECEDF3] p-3 w-[640px] h-[360px] bg-white">
        <div className="text-[#121521] text-lg font-medium mb-2">Median Rent</div>
        <div className="flex items-center gap-6 justify-around">
          <div className="text-[#121521] text-xl font-medium">{formatCurrency((data as any).housing_data.costs.median_rent)}</div>
          <div className="relative w-[160px] h-[160px]">
            <Doughnut data={renterData as any} options={options as any} />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center text-sm text-[#2c3e50]">
              Renter<br />
              {(data as any).housing_data.costs.renter_cost_burden}%
            </div>
          </div>
          <div className="text-green-600">↑ {((data as any).housing_data.costs.median_rent_percentage_increase || 0).toFixed(1)}%</div>
        </div>
      </div>
    )
  }

  const renderIncomeCard = (data: DemographicData) => {
    const incData = getIncomeChartData(data as any, false)
    const incOpts = getIncomeChartOptions(false)
    return (
      <div className="rounded-2xl border border-[#ECEDF3] p-3 w-[640px] h-[360px] bg-white">
        <div className="text-[#121521] text-lg font-medium mb-2">Income Distribution</div>
        <div className="h-[220px]"><Bar data={incData as any} options={incOpts as any} /></div>
      </div>
    )
  }

  const renderUnemploymentCard = (data: DemographicData) => {
    const gData = getUnemploymentGaugeData(data as any, false)
    const gOpts = getUnemploymentGaugeOptions(false)
    return (
      <div className="rounded-2xl border border-[#ECEDF3] p-3 w-[640px] h-[360px] bg-white">
        <div className="text-[#121521] text-lg font-medium mb-2">Unemployment Rate</div>
        <div className="relative w-[320px] h-[200px] mx-auto">
          <Doughnut data={gData as any} options={gOpts as any} />
          <div className="absolute top-[65%] left-1/2 -translate-x-1/2 text-xl font-bold text-[#2c3e50]">{(data as any).economic_data.unemployment.rate}%</div>
          <div className="absolute top-[90%] left-1/2 -translate-x-1/2 text-sm text-[#6c757d]">Unemployment</div>
        </div>
      </div>
    )
  }

  const toTitleCase = (key: string) =>
    key
      .replace(/_/g, ' ')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/^\w/, (c) => c.toUpperCase())
      .replace(/\b\w/g, (c) => c.toUpperCase())

  type DetailItem = { title: string; description?: string | number; icon: React.ReactNode; binding?: string }

  const generatedPropertyItems = useMemo<DetailItem[]>(() => {
    const items: DetailItem[] = []
    if (!propertyData) return items
    const addItem = (label: string, val: any, binding: string) => {
      if (isHiddenField(binding)) return
      const formatted = formatValue(val)
      if (formatted === undefined) return
      items.push({ title: mapLabel(binding, label), description: formatted as any, icon: getIcon(binding), binding })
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

  const handleIconClick = (sectionId: string) => {
    setIsExpanded(true)
    setActiveSection(sectionId)
    setExpandedSections([sectionId])
    requestAnimationFrame(() => {
      const container = containerRef.current
      const target = sectionRefs.current[sectionId]
      if (container && target) {
        const containerRect = container.getBoundingClientRect()
        const targetRect = target.getBoundingClientRect()
        const offset = 12
        const top = container.scrollTop + (targetRect.top - containerRect.top) - offset
        container.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
      }
    })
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
              <div className="text-sm text-muted-foreground px-1 py-2">No property details with values available.</div>
            )}
          </div>
        )
      case "property-images":
        return (
          <div className="space-y-3">
            {isLoadingImages && readyImages.length === 0 ? (
              <div className="grid grid-cols-2 gap-2">
                {[0,1,2,3].map(i => (
                  <Skeleton key={i} className="aspect-square rounded-lg" />
                ))}
              </div>
            ) : readyImages.length === 0 ? (
              <div className="text-sm text-muted-foreground px-1 py-2">No images available for this property.</div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {readyImages.map((img, idx) => (
                  <div
                    key={idx}
                    className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing"
                    draggable
                    onDragStart={(e) => setDragData(e, { kind: 'element', element: { type: 'image', src: img.src, s3Key: img.s3Key, alt: `Property Image ${idx + 1}`, defaultSize: { width: 0.45, height: 0.3 } } })}
                    title="Drag to canvas"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.src} alt={`img-${idx}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )
      case "deal-structure":
        return (
          <div className="space-y-3">
          
            <div className="space-y-2">
              {(() => {
                const ds = (dealStructureApi?.data?.dealStructure || null) as any
                const items = buildDealStructureItems(ds)
                if (items.length === 0) {
                  return <div className="text-sm text-muted-foreground px-1 py-2">No deal structure values available.</div>
                }
                return items.map((row) => (
                  <DealStructureItem
                    key={row.binding}
                    label={row.label}
                    value={row.value}
                    binding={row.binding}
                    weight={row.weight}
                    icon={<DealStructureIcon />}
                  />
                ))
              })()}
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
            
            <div className="space-y-2">
              {(docsLoading || docsFetching) ? (
                <div className="space-y-2">
                  {[0,1,2].map((i) => (
                    <div key={i} className="flex items-center gap-2 p-2 border border-border rounded">
                      <Skeleton className="h-4 w-4 rounded" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-3 w-1/3" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                      <Skeleton className="h-10 w-16" />
                    </div>
                  ))}
                </div>
              ) : (() => {
                const cats = documentCategories || []
                const base = (import.meta as any).env?.VITE_PRESENTATIONS_API_BASE_URL
                const list: Array<{ label: string; file: any }> = []
                cats.forEach((c: any) => c.files?.forEach((f: any) => list.push({ label: c.label, file: f })))
                if (list.length === 0) return <div className="text-sm text-muted-foreground px-1 py-2">No documents uploaded.</div>
                return list.map((it, idx) => (
                  <DocumentItem
                    key={`${it.file.s3_key || it.file.url || it.file.name}-${idx}`}
                    label={it.label}
                    fileName={it.file.name || 'Document'}
                    s3Key={it.file.s3_key}
                    linkBase={base}
                    icon={<FileText className="h-4 w-4 text-gray-500" />}
                    thumbnail={it.file.thumbnailUrl || it.file.url || it.file.previewUrl}
                  />
                ))
              })()}
            </div>
          </div>
        )
      case "demographics":
        return (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">Drag a chart or stat to the canvas</p>
            <div className="space-y-2">
              {!demoData && (
                <div className="text-xs text-muted-foreground px-1 py-2">Demographic data is not available for this property.</div>
              )}
              <div
                className="border border-border rounded-[0.5rem] p-2 cursor-grab active:cursor-grabbing select-none overflow-hidden"
                draggable
                onMouseEnter={async () => { if (demoData && !demoPreviews['homeValue']) await ensurePreview('homeValue', () => renderHomeValueCard(demoData as any)) }}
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
                onMouseEnter={async () => { if (demoData && !demoPreviews['rent']) await ensurePreview('rent', () => renderRentCard(demoData as any)) }}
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
                onMouseEnter={async () => { if (demoData && !demoPreviews['income']) await ensurePreview('income', () => renderIncomeCard(demoData as any)) }}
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
                onMouseEnter={async () => { if (demoData && !demoPreviews['unemployment']) await ensurePreview('unemployment', () => renderUnemploymentCard(demoData as any)) }}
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
                onMouseEnter={async () => { if (demoData && !demoPreviews['trend']) await ensurePreview('trend', () => <DemographicCharts data={demoData} />) }}
                onDragStart={async (e) => {
                  if (!demoData) return
                  const src = demoPreviews['trend'] || await ensurePreview('trend', () => <DemographicCharts data={demoData} />)
                  setDragData(e, { kind: 'element', element: { type: 'image', src, alt: 'All Demographics Chart', defaultSize: { width: 0.6, height: 0.35 } } })
                }}
                title="Drag chart to canvas"
              >
                <div className="text-xs text-gray-600 mb-1">All Demographics Chart</div>
                {demoPreviews['trend'] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={demoPreviews['trend']} alt="trend" className="w-full h-auto rounded" />
                ) : (
                  <div className="bg-gray-100 h-24 rounded" />
                )}
              </div>
              <div
                className="border border-border rounded-[0.5rem] p-2 cursor-grab active:cursor-grabbing select-none overflow-hidden"
                draggable
                onMouseEnter={async () => { if (demoData && !demoPreviews['race']) await ensurePreview('race', () => <RaceDistribution data={demoData} />) }}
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
                onMouseEnter={async () => { if (demoData && !demoPreviews['age']) await ensurePreview('age', () => <PopulationPyramid data={demoData} />) }}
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

  const handleToggle = () => {
    if (containerRef.current) {
      const parent = containerRef.current.parentElement
      if (parent) {
        const parentWidth = parent.getBoundingClientRect().width
        if (isInital.current || parseFloat(panelPreviousWidth) > parseFloat(panelWidth)) {
          setpanelPreviousWidth(`${parentWidth - 100}px`)
          setPanelWidth(`${parentWidth + 100}px`)
        } else {
          setpanelPreviousWidth(`${parentWidth + 100}px`)
          setPanelWidth(`${parentWidth - 100}px`)
        }
        isInital.current = false
      }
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
              width: panelWidth,
              transition: 'width 0.2s cubic-bezier(.4,1,.4,1)',
              minWidth: '16vw',
              maxWidth: '25vw',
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
