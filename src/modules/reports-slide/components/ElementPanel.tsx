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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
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
import { useGetPinnedCompsQuery } from '@/redux/api/comps/compsApi'
import type { Comp as ApiComp, CompType } from '@/redux/api/comps/compsTypes'
import ComparableCard from './draggable-elements/ComparableCard'
import { useSidebar } from "@/context/SidebarContext"


// comparables png

import bath from '@/assets/reports_slide_icons/comparables_pngs/bath.png'
import bed from '@/assets/reports_slide_icons/comparables_pngs/bed.png'
import car from '@/assets/reports_slide_icons/comparables_pngs/car.png'
import lot from '@/assets/reports_slide_icons/comparables_pngs/lot.png'
import sqft from '@/assets/reports_slide_icons/comparables_pngs/sqft.png'
import year_built from '@/assets/reports_slide_icons/comparables_pngs/year_built.png'


// High-res icon cache and loader for comparables previews
const ICON_SOURCES = {
  bed,
  sqft,
  year_built,
  bath,
  lot,
  car,
} as const;

const ICON_CACHE: Record<string, HTMLImageElement> = {};

const loadIcon = (key: keyof typeof ICON_SOURCES): Promise<HTMLImageElement> => {
  return new Promise((resolve) => {
    const cached = ICON_CACHE[key];
    if (cached && cached.complete) return resolve(cached);
    const img = new Image();
    try { (img as any).crossOrigin = 'anonymous'; } catch {}
    img.onload = () => resolve(img);
    img.src = ICON_SOURCES[key] as unknown as string;
    ICON_CACHE[key] = img;
  });
};


function ComparablesPanel({ propertyId }: { propertyId: string; propertyData: any }) {
  const [compType, setCompType] = useState<CompType>('sold')
  // No source filter for now per request
  const limit = 12
  const offset = 0
  const { data: compsResp, isLoading: compsLoading, isFetching: compsFetching } = useGetPinnedCompsQuery(
    { property_id: propertyId, comp_type: compType, limit, offset },
    { skip: !propertyId }
  ) as any
  const [compPreviews, setCompPreviews] = useState<Record<string, string>>({})
  const inFlightRef = useRef<Map<string, Promise<string>>>(new Map())
 

  // Higher quality: use 2x resolution and scale down for sharpness
  const ensureCompPreview = async (key: string, comp: ApiComp) => {
    console.log('ensureCompPreview called for key:', key, 'existing preview:', !!compPreviews[key])
    if (compPreviews[key]) return compPreviews[key]

    // Double resolution for higher quality, scale down via CSS or <img width=...>
    const CARD_W = 350, CARD_H = 500
    const SCALE = 2
    const W = CARD_W * SCALE, H = CARD_H * SCALE

    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')!

    // Helper for scaling all coordinates
    const s = (n: number) => n * SCALE
 
    // Preload icons once (cached after first run)
    const preloadedIcons: Record<string, HTMLImageElement> = {}
    try {
      preloadedIcons['bed'] = await loadIcon('bed')
      preloadedIcons['sqft'] = await loadIcon('sqft')
      preloadedIcons['year_built'] = await loadIcon('year_built')
      preloadedIcons['bath'] = await loadIcon('bath')
      preloadedIcons['lot'] = await loadIcon('lot')
      preloadedIcons['car'] = await loadIcon('car')
    } catch {}
 
    // Card background
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, W, H)

    // Card border
    ctx.strokeStyle = '#e5e7eb'
    ctx.lineWidth = SCALE
    ctx.strokeRect(0, 0, W, H)

    // Image area with gradient background (smaller image area, more map)
    // Old: y=8, h=184; New: y=16, h=110 (smaller, more margin)
    const imgAreaX = s(8), imgAreaY = s(16), imgAreaW = s(334), imgAreaH = s(110)
    const gradient = ctx.createLinearGradient(0, 0, W, imgAreaY + imgAreaH)
    gradient.addColorStop(0, '#ddd6fe')
    gradient.addColorStop(1, '#bfdbfe')
    ctx.fillStyle = gradient
    ctx.fillRect(imgAreaX, imgAreaY, imgAreaW, imgAreaH)

    // Draw property image if available
    const imageUrl = comp.displayImageUrl
    if (imageUrl) {
      // Draw image asynchronously, so we need to return a promise that resolves after drawing
      return new Promise<string>((resolve) => {
        const img = new window.Image()
        img.crossOrigin = "anonymous"
        img.onload = () => {
          // Draw the image inside the image area, cover style, but smaller area
          const areaW = imgAreaW, areaH = imgAreaH
          const imgW = img.width, imgH = img.height
          let drawW = areaW, drawH = areaH, dx = imgAreaX, dy = imgAreaY
          if (imgW && imgH) {
            const scale = Math.max(areaW / imgW, areaH / imgH)
            drawW = imgW * scale
            drawH = imgH * scale
            dx = imgAreaX + (areaW - drawW) / 2
            dy = imgAreaY + (areaH - drawH) / 2
          }
          ctx.save()
          // Clip to rounded rect
          ctx.beginPath()
          const r = s(12)
          ctx.moveTo(imgAreaX + r, imgAreaY)
          ctx.lineTo(imgAreaX + areaW - r, imgAreaY)
          ctx.quadraticCurveTo(imgAreaX + areaW, imgAreaY, imgAreaX + areaW, imgAreaY + r)
          ctx.lineTo(imgAreaX + areaW, imgAreaY + areaH - r)
          ctx.quadraticCurveTo(imgAreaX + areaW, imgAreaY + areaH, imgAreaX + areaW - r, imgAreaY + areaH)
          ctx.lineTo(imgAreaX + r, imgAreaY + areaH)
          ctx.quadraticCurveTo(imgAreaX, imgAreaY + areaH, imgAreaX, imgAreaY + areaH - r)
          ctx.lineTo(imgAreaX, imgAreaY + r)
          ctx.quadraticCurveTo(imgAreaX, imgAreaY, imgAreaX + r, imgAreaY)
          ctx.closePath()
          ctx.clip()
          ctx.drawImage(img, dx, dy, drawW, drawH)
          ctx.restore()

          // Continue drawing overlays
          drawOverlays()
        }
        img.onerror = () => {
          // If image fails, just draw overlays
          drawOverlays()
        }
        img.src = imageUrl
        // Helper to draw overlays and resolve
        const drawOverlays = () => {
          // Price tag (top-left)
          const priceText = `$${comp.price?.toLocaleString() || '0'}`
          ctx.fillStyle = comp.compType === 'sold' ? '#dbeafe' : '#ffffff'
          ctx.fillRect(s(16), s(16), Math.max(s(60), priceText.length * s(6) + s(10)), s(24))
          ctx.strokeStyle = comp.compType === 'sold' ? '#3b82f6' : '#d1d5db'
          ctx.lineWidth = comp.compType === 'sold' ? SCALE * 2 : SCALE
          ctx.strokeRect(s(16), s(16), Math.max(s(60), priceText.length * s(6) + s(10)), s(24))
          ctx.fillStyle = '#111827'
          ctx.font = `bold ${s(11)}px Arial`
          ctx.fillText(priceText, s(20), s(32))

          // Score badge (top-right)
          const scoreText = comp.compScore ? Math.round(comp.compScore * 100).toString() : '—'
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(s(290), s(16), s(44), s(24))
          ctx.strokeStyle = '#d1d5db'
          ctx.lineWidth = SCALE
          ctx.strokeRect(s(290), s(16), s(44), s(24))
          ctx.fillStyle = '#111827'
          ctx.font = `bold ${s(10)}px Arial`
          ctx.fillText('📊', s(294), s(30))
          ctx.fillText(scoreText, s(308), s(32))

          // Status badge (bottom-left of image area)
          const statusText = comp.listingStatus === 'for_sale' ? 'Active' : 
                            comp.listingStatus === 'sold' ? 'Sold' : 
                            comp.listingStatus === 'pending' ? 'Pending' : 'Active'
          const statusColors = {
            'Active': { bg: '#dcfce7', border: '#16a34a', text: '#15803d' },
            'Sold': { bg: '#fee2e2', border: '#dc2626', text: '#dc2626' },
            'Pending': { bg: '#fed7aa', border: '#ea580c', text: '#ea580c' }
          }
          const statusColor = statusColors[statusText as keyof typeof statusColors] || statusColors.Active
          const statusWidth = statusText.length * s(6) + s(16)
          ctx.fillStyle = statusColor.bg
          ctx.fillRect(s(16), imgAreaY + imgAreaH - s(20), statusWidth, s(20))
          ctx.strokeStyle = statusColor.border
          ctx.lineWidth = SCALE
          ctx.strokeRect(s(16), imgAreaY + imgAreaH - s(20), statusWidth, s(20))
          ctx.fillStyle = statusColor.text
          ctx.font = `bold ${s(10)}px Arial`
          ctx.fillText(statusText, s(20), imgAreaY + imgAreaH - s(6))

          // Address
          ctx.fillStyle = '#111827'
          ctx.font = `bold ${s(14)}px Arial`
          const address = comp.address || 'Property Address'
          const truncatedAddress = address.length > 40 ? address.substring(0, 40) + '...' : address
          ctx.fillText(truncatedAddress, s(16), imgAreaY + imgAreaH + s(30))

          // Property details grid with icons (simplified)
          const details = [
            { key: 'bed', label: 'Beds', value: `${comp.bedrooms || 0}` },
            { key: 'sqft', label: 'sqft', value: `${comp.squareFeet?.toLocaleString() || '0'}` },
            { key: 'year_built', label: '', value: `${comp.yearBuilt || 'N/A'}` },
            { key: 'bath', label: 'Baths', value: `${comp.bathrooms || 0}` },
            { key: 'lot', label: 'lot', value: `${comp.lotSquareFeet ? (comp.lotSquareFeet / 43560).toFixed(2) : '0.30'}` },
            { key: 'car', label: 'Cars', value: `${comp.propertyDetails?.garageType?.includes('2') ? 2 : 1}` },
          ] as const

          ctx.font = `bold ${s(11)}px Arial`
          for (let i = 0; i < details.length; i++) {
            const detail = details[i]
            const col = i % 3
            const row = Math.floor(i / 3)
            const x = s(16) + (col * s(110))
            const y = imgAreaY + imgAreaH + s(60) + (row * s(40))
            // Draw icon 20x20 logical (scaled)
            try {
              const iconImg = preloadedIcons[detail.key as any]
              if (iconImg) {
                const iconSize = s(16)
                ctx.drawImage(iconImg, x, y - iconSize + s(2), iconSize, iconSize)
              }
            } catch {}
            // Draw value and label
            ctx.fillStyle = '#374151'
            ctx.font = `bold ${s(11)}px Arial`
            ctx.fillText(detail.value, x + s(22), y)
            if (detail.label) {
              ctx.fillStyle = '#6b7280'
              ctx.font = `${s(10)}px Arial`
              ctx.fillText(detail.label, x + s(22), y + s(14))
            }
          }

          // Separator line
          ctx.strokeStyle = '#e5e7eb'
          ctx.lineWidth = SCALE
          ctx.beginPath()
          ctx.moveTo(s(16), imgAreaY + imgAreaH + s(120))
          ctx.lineTo(s(334), imgAreaY + imgAreaH + s(120))
          ctx.stroke()

          // Comparison metrics
          ctx.fillStyle = '#6b7280'
          ctx.font = `${s(11)}px Arial`
          ctx.fillText('Average Price:', s(16), imgAreaY + imgAreaH + s(140))
          ctx.fillStyle = '#059669'
          ctx.fillText('↑ $' + (comp.price?.toLocaleString() || '0') + ' (0%)', s(180), imgAreaY + imgAreaH + s(140))

          ctx.fillStyle = '#6b7280'
          ctx.fillText('Average sqft:', s(16), imgAreaY + imgAreaH + s(160))
          ctx.fillStyle = '#059669'
          ctx.fillText('↑ ' + (comp.squareFeet?.toLocaleString() || '0') + ' sqft (0%)', s(180), imgAreaY + imgAreaH + s(160))

          ctx.fillStyle = '#6b7280'
          ctx.fillText('Average Age:', s(16), imgAreaY + imgAreaH + s(180))
          ctx.fillStyle = '#dc2626'
          const ageText = comp.yearBuilt ? `${new Date().getFullYear() - comp.yearBuilt} years` : 'N/A'
          ctx.fillText('↓ ' + ageText, s(180), imgAreaY + imgAreaH + s(180))

          // Map section background (make map area much larger and more prominent)
          // Old: y=410, h=80; New: y=imgAreaY+imgAreaH+s(200), h=s(180)
          const mapY = imgAreaY + imgAreaH + s(200)
          const mapH = s(180)
          ctx.fillStyle = '#f3f4f6'
          ctx.fillRect(s(16), mapY, s(318), mapH)
          ctx.strokeStyle = '#d1d5db'
          ctx.strokeRect(s(16), mapY, s(318), mapH)

          // Map gradient (bigger, more vertical space)
          const mapGradient = ctx.createLinearGradient(s(16), mapY, s(334), mapY + mapH)
          mapGradient.addColorStop(0, '#dbeafe')
          mapGradient.addColorStop(1, '#dcfce7')
          ctx.fillStyle = mapGradient
          ctx.fillRect(s(16), mapY, s(318), mapH)

          // Subject marker (centered in map area)
          ctx.fillStyle = '#dc2626'
          ctx.beginPath()
          ctx.arc(s(175), mapY + mapH / 2, s(16), 0, 2 * Math.PI)
          ctx.fill()
          ctx.fillStyle = '#ffffff'
          ctx.font = `bold ${s(12)}px Arial`
          ctx.fillText('S', s(171), mapY + mapH / 2 + s(5))

          // Distance label (bottom right of map area)
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(s(260), mapY + mapH - s(26), s(70), s(16))
          ctx.strokeStyle = '#d1d5db'
          ctx.strokeRect(s(260), mapY + mapH - s(26), s(70), s(16))
          ctx.fillStyle = '#111827'
          ctx.font = `${s(10)}px Arial`
          ctx.fillText(`Distance: ${comp.distanceFromSubject?.toFixed(1) || '0.0'} mi`, s(264), mapY + mapH - s(14))

          // Output at full quality
          const dataUrl = canvas.toDataURL('image/png', 1.0)
          console.log('Canvas preview generated for key:', key, 'dataUrl length:', dataUrl.length)
          setCompPreviews((prev) => ({ ...prev, [key]: dataUrl }))
          resolve(dataUrl)
        }
      })
    } else {
      // No image, just draw overlays as before
      // Price tag (top-left)
      const priceText = `$${comp.price?.toLocaleString() || '0'}`
      ctx.fillStyle = comp.compType === 'sold' ? '#dbeafe' : '#ffffff'
      ctx.fillRect(s(16), s(16), Math.max(s(60), priceText.length * s(6) + s(10)), s(24))
      ctx.strokeStyle = comp.compType === 'sold' ? '#3b82f6' : '#d1d5db'
      ctx.lineWidth = comp.compType === 'sold' ? SCALE * 2 : SCALE
      ctx.strokeRect(s(16), s(16), Math.max(s(60), priceText.length * s(6) + s(10)), s(24))
      ctx.fillStyle = '#111827'
      ctx.font = `bold ${s(11)}px Arial`
      ctx.fillText(priceText, s(20), s(32))

      // Score badge (top-right)
      const scoreText = comp.compScore ? Math.round(comp.compScore * 100).toString() : '—'
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(s(290), s(16), s(44), s(24))
      ctx.strokeStyle = '#d1d5db'
      ctx.lineWidth = SCALE
      ctx.strokeRect(s(290), s(16), s(44), s(24))
      ctx.fillStyle = '#111827'
      ctx.font = `bold ${s(10)}px Arial`
      ctx.fillText('📊', s(294), s(30))
      ctx.fillText(scoreText, s(308), s(32))

      // Status badge (bottom-left of image area)
      const statusText = comp.listingStatus === 'for_sale' ? 'Active' : 
                        comp.listingStatus === 'sold' ? 'Sold' : 
                        comp.listingStatus === 'pending' ? 'Pending' : 'Active'
      const statusColors = {
        'Active': { bg: '#dcfce7', border: '#16a34a', text: '#15803d' },
        'Sold': { bg: '#fee2e2', border: '#dc2626', text: '#dc2626' },
        'Pending': { bg: '#fed7aa', border: '#ea580c', text: '#ea580c' }
      }
      const statusColor = statusColors[statusText as keyof typeof statusColors] || statusColors.Active
      const statusWidth = statusText.length * s(6) + s(16)
      // Place status badge at bottom of image area
      ctx.fillStyle = statusColor.bg
      ctx.fillRect(s(16), imgAreaY + imgAreaH - s(20), statusWidth, s(20))
      ctx.strokeStyle = statusColor.border
      ctx.lineWidth = SCALE
      ctx.strokeRect(s(16), imgAreaY + imgAreaH - s(20), statusWidth, s(20))
      ctx.fillStyle = statusColor.text
      ctx.font = `bold ${s(10)}px Arial`
      ctx.fillText(statusText, s(20), imgAreaY + imgAreaH - s(6))

      // Address
      ctx.fillStyle = '#111827'
      ctx.font = `bold ${s(14)}px Arial`
      const address = comp.address || 'Property Address'
      const truncatedAddress = address.length > 40 ? address.substring(0, 40) + '...' : address
      ctx.fillText(truncatedAddress, s(16), imgAreaY + imgAreaH + s(30))

      // Property details grid with icons (simplified)
      const details = [
        [`🛏️ ${comp.bedrooms || 0}`, 'Beds'],
        [`📐 ${comp.squareFeet?.toLocaleString() || '0'}`, 'sqft'],
        [`🏗️ ${comp.yearBuilt || 'N/A'}`, ''],
        [`🚿 ${comp.bathrooms || 0}`, 'Baths'],
        [`🌿 ${comp.lotSquareFeet ? (comp.lotSquareFeet / 43560).toFixed(2) : '0.30'}`, 'lot'],
        [`🚗 ${comp.propertyDetails?.garageType?.includes('2') ? 2 : 1}`, 'Cars']
      ]
      ctx.font = `bold ${s(11)}px Arial`
      for (let i = 0; i < details.length; i++) {
        const detail = details[i]
        const col = i % 3
        const row = Math.floor(i / 3)
        const x = s(16) + (col * s(110))
        const y = imgAreaY + imgAreaH + s(60) + (row * s(35))
        try {
          const iconImg = preloadedIcons[detail[0].replace(/[🛏️📐🏗️🚿🌿🚗]/g, '') as any]
          if (iconImg) {
            const iconSize = s(8)
            ctx.drawImage(iconImg, x, y - iconSize + s(2), iconSize, iconSize)
          }
        } catch {}
        ctx.fillStyle = '#374151'
        ctx.font = `bold ${s(11)}px Arial`
        ctx.fillText(detail[0], x, y)
        if (detail[1]) {
          ctx.fillStyle = '#6b7280'
          ctx.font = `${s(10)}px Arial`
          ctx.fillText(detail[1], x, y + s(14))
        }
      }

      // Separator line
      ctx.strokeStyle = '#e5e7eb'
      ctx.lineWidth = SCALE
      ctx.beginPath()
      ctx.moveTo(s(16), imgAreaY + imgAreaH + s(120))
      ctx.lineTo(s(334), imgAreaY + imgAreaH + s(120))
      ctx.stroke()

      // Comparison metrics
      ctx.fillStyle = '#6b7280'
      ctx.font = `${s(11)}px Arial`
      ctx.fillText('Average Price:', s(16), imgAreaY + imgAreaH + s(140))
      ctx.fillStyle = '#059669'
      ctx.fillText('↑ $' + (comp.price?.toLocaleString() || '0') + ' (0%)', s(180), imgAreaY + imgAreaH + s(140))

      ctx.fillStyle = '#6b7280'
      ctx.fillText('Average sqft:', s(16), imgAreaY + imgAreaH + s(160))
      ctx.fillStyle = '#059669'
      ctx.fillText('↑ ' + (comp.squareFeet?.toLocaleString() || '0') + ' sqft (0%)', s(180), imgAreaY + imgAreaH + s(160))

      ctx.fillStyle = '#6b7280'
      ctx.fillText('Average Age:', s(16), imgAreaY + imgAreaH + s(180))
      ctx.fillStyle = '#dc2626'
      const ageText = comp.yearBuilt ? `${new Date().getFullYear() - comp.yearBuilt} years` : 'N/A'
      ctx.fillText('↓ ' + ageText, s(180), imgAreaY + imgAreaH + s(180))

      // Map section background (make map area much larger and more prominent)
      const mapY = imgAreaY + imgAreaH + s(200)
      const mapH = s(180)
      ctx.fillStyle = '#f3f4f6'
      ctx.fillRect(s(16), mapY, s(318), mapH)
      ctx.strokeStyle = '#d1d5db'
      ctx.strokeRect(s(16), mapY, s(318), mapH)

      // Map gradient (bigger, more vertical space)
      const mapGradient = ctx.createLinearGradient(s(16), mapY, s(334), mapY + mapH)
      mapGradient.addColorStop(0, '#dbeafe')
      mapGradient.addColorStop(1, '#dcfce7')
      ctx.fillStyle = mapGradient
      ctx.fillRect(s(16), mapY, s(318), mapH)

      // Subject marker (centered in map area)
      ctx.fillStyle = '#dc2626'
      ctx.beginPath()
      ctx.arc(s(175), mapY + mapH / 2, s(16), 0, 2 * Math.PI)
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.font = `bold ${s(12)}px Arial`
      ctx.fillText('S', s(171), mapY + mapH / 2 + s(5))

      // Distance label (bottom right of map area)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(s(260), mapY + mapH - s(26), s(70), s(16))
      ctx.strokeStyle = '#d1d5db'
      ctx.strokeRect(s(260), mapY + mapH - s(26), s(70), s(16))
      ctx.fillStyle = '#111827'
      ctx.font = `${s(10)}px Arial`
      ctx.fillText(`Distance: ${comp.distanceFromSubject?.toFixed(1) || '0.0'} mi`, s(264), mapY + mapH - s(14))

      // Output at full quality
      const dataUrl = canvas.toDataURL('image/png', 1.0)
      console.log('Canvas preview generated for key:', key, 'dataUrl length:', dataUrl.length)
      setCompPreviews((prev) => ({ ...prev, [key]: dataUrl }))
      return dataUrl
    }
  }

  const items = compsResp?.comps || []
  const loading = compsLoading || compsFetching

  // Prefetch first batch of previews for visible items
  useEffect(() => {
    const prefetch = async () => {
      const slice = items.slice(0, 8)
      for (const c of slice) {
        const k = (c as any).pk || `${c.propertyId}-${c.source}-${c.sourceId}`
        if (!compPreviews[k] && !inFlightRef.current.get(k)) {
          void ensureCompPreview(k, c)
        }
      }
    }
    if (items.length > 0) prefetch()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, compType])

  return (
    <div className="space-y-3">
      {/* Full-width comp type select */}
      <Select value={compType} onValueChange={(v) => setCompType(v as CompType)}>
        <SelectTrigger size="sm" className="w-full">
          <SelectValue placeholder="Select comparable type" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="sold">Sold</SelectItem>
          <SelectItem value="long term rental">Long Term Rental</SelectItem>
          <SelectItem value="mid term rental">Mid Term Rental</SelectItem>
          <SelectItem value="short term rental">Short Term Rental</SelectItem>
          <SelectItem value="legacy">Legacy</SelectItem>
        </SelectContent>
      </Select>

      {loading && items.length === 0 && (
        <div className="grid grid-cols-2 gap-2">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded" />)}
        </div>
      )}

      {!loading && items.length === 0 && (
        <div className="p-2 bg-gray-50 rounded text-sm text-muted-foreground">
          No pinned comps found. Open the main comps page to generate or pin comparables.
          <div className="mt-2">
            <a
              className="text-blue-600 hover:underline"
              href={`/properties/add/${propertyId}`}
              target="_blank"
              rel="noreferrer"
            >
              Go to Property Listing Comps
            </a>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {items.map((c: ApiComp) => {
          const key = (c as any).pk || `${c.propertyId}-${c.source}-${c.sourceId}`
          const preview = compPreviews[key]
          return (
            <div
              key={key}
              className="cursor-grab flex justify-center active:cursor-grabbing select-none"
              draggable
              onMouseEnter={async () => { if (!preview) await ensureCompPreview(key, c) }}
              onDragStart={async (e) => {
                const src = preview || await ensureCompPreview(key, c)
                setDragData(e, { kind: 'element', element: { type: 'image', src, alt: c.address, defaultSize: { width: 0.35, height: 0.45 } } })
              }}
              title="Drag comparable to canvas"
            >
              <ComparableCard comp={c} size="normal" />
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function ElementsPanel() {
  const [isExpanded, setIsExpanded] = useState(false)
  const { isCollapsed, toggleSidebar } = useSidebar()
  
  // Update slide sidebar when elements panel expands
  useEffect(() => {
    const slideSidebar = document.querySelector('.sidebar-width-control') as HTMLElement
    const slideSidebarThumbnail = document.querySelector('.sidebar-thumbnail-control') as HTMLElement
    

    if (slideSidebar) {
      if (isExpanded) {
        slideSidebar.classList.remove('w-60')
        slideSidebarThumbnail.classList.remove('h-24')
        slideSidebar.classList.add('w-40')
        slideSidebarThumbnail.classList.add('h-16')
          if(!isCollapsed) {
            toggleSidebar()
          }
        } else {
          slideSidebar.classList.remove('w-40')
          slideSidebarThumbnail.classList.remove('h-16')
        slideSidebar.classList.add('w-60')
        slideSidebarThumbnail.classList.add('h-24')
      }
    }
  }, [isExpanded])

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
    const { default: _html2canvas } = await import('html2canvas')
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
      const canvas = await _html2canvas(container, {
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
          <ComparablesPanel propertyId={propertyId} propertyData={propertyData} />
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
              minWidth: '20vw',
              maxWidth: '40vw',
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
