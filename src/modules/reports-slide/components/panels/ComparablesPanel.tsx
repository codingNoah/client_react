import { useState, useRef, useEffect } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from "@/components/ui/skeleton"
import { setDragData } from "../dnd/payload"
import { useGetPinnedCompsQuery } from '@/redux/api/comps/compsApi'
import type { Comp as ApiComp, CompType } from '@/redux/api/comps/compsTypes'
import ComparableCard from '../draggable-elements/ComparableCard'

// comparables png imports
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

interface ComparablesPanelProps {
  propertyId: string;
  propertyData: any;
}

export function ComparablesPanel({ propertyId }: ComparablesPanelProps) {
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
            // Draw icon smaller (12x12 logical, scaled)
            try {
              const iconImg = preloadedIcons[detail.key as any]
              if (iconImg) {
                const iconSize = s(12)
                ctx.drawImage(iconImg, x, y - iconSize + s(2), iconSize, iconSize)
              }
            } catch {}
            // Draw value and label
            ctx.fillStyle = '#374151'
            ctx.font = `bold ${s(11)}px Arial`
            ctx.fillText(detail.value, x + s(18), y)
            if (detail.label) {
              ctx.fillStyle = '#6b7280'
              ctx.font = `${s(10)}px Arial`
              ctx.fillText(detail.label, x + s(18), y + s(14))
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
        // Draw icon smaller (12x12 logical, scaled)
        try {
          const iconImg = preloadedIcons[detail.key as any]
          if (iconImg) {
            const iconSize = s(12)
            ctx.drawImage(iconImg, x, y - iconSize + s(2), iconSize, iconSize)
          }
        } catch {}
        // Draw value and label
        ctx.fillStyle = '#374151'
        ctx.font = `bold ${s(11)}px Arial`
        ctx.fillText(detail.value, x + s(18), y)
        if (detail.label) {
          ctx.fillStyle = '#6b7280'
          ctx.font = `${s(10)}px Arial`
          ctx.fillText(detail.label, x + s(18), y + s(14))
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
        {items.map((c: ApiComp, index: number) => {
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
                setDragData(e, { kind: 'element', element: { type: 'image', src, alt: c.address, defaultSize: { width: 0.35, height: 0.45 }, templateBinding: `property.comps[${index}]` } } )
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
