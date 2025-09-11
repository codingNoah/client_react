import React from "react"
import { BarChart3 } from "lucide-react"
import CompPinIcon from "@/assets/icons/pin.svg?react"
import ReiBedIcon from "@/assets/icons/bed.svg?react"
import ReiBathIcon from "@/assets/icons/bath.svg?react"
import ReiSqFtIcon from "@/assets/icons/sqft.svg?react"
import ReiLotIcon from "@/assets/icons/lot.svg?react"
import ReiBuiltIcon from "@/assets/icons/year_built.svg?react"
import ReiCarIcon from "@/assets/icons/car.svg?react"

type Props = {
  address: string
  city?: string
  state?: string
  zipCode?: string
  price?: number
  pricePerSqFt?: number
  bedrooms?: number
  bathrooms?: number
  squareFeet?: number
  yearBuilt?: number
  distanceFromSubject?: number
  imageUrl?: string
  s3Key?: string
  status?: string
  score?: number
}

/**
 * Lightweight, capture-friendly comparable card used to generate draggable image previews.
 * Avoids app-only components like S3Image to keep html2canvas reliable.
 */
export function ComparableItem(props: Props) {
  const {
    address,
    city,
    state,
    zipCode,
    price,
    pricePerSqFt,
    bedrooms,
    bathrooms,
    squareFeet,
    yearBuilt,
    distanceFromSubject,
    imageUrl,
    s3Key,
    status,
    score,
  } = props

  const resolvedImg = imageUrl
  const fmtCurrency = (v?: number) =>
    typeof v === 'number' ? v.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }) : '—'
  const fmt = (v?: number) => (typeof v === 'number' ? v.toLocaleString('en-US') : '—')
  const displayScore = (() => {
    if (typeof score !== 'number') return '—'
    return score <= 1 ? Math.round(score * 100) : Math.round(score)
  })()
  const statusLabel = (() => {
    switch ((status || '').toLowerCase()) {
      case 'for_sale': return 'Active'
      case 'sold': return 'Sold'
      case 'pending': return 'Pending'
      default: return status || 'Active'
    }
  })()
  const statusChipClasses = (() => {
    const s = (statusLabel || '').toLowerCase()
    if (s.includes('sold')) return 'border border-red-500 bg-red-100 text-red-600'
    if (s.includes('pending')) return 'border border-orange-500 bg-orange-100 text-orange-600'
    if (s.includes('active')) return 'border border-green-500 bg-green-100 text-green-600'
    return 'bg-gray-100 text-gray-700'
  })()

  return (
    <div className="w-[640px] h-[360px] rounded-xl border border-[#ECEDF3] bg-white overflow-hidden">
      <div className="relative h-[180px] bg-gray-100">
        {resolvedImg ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={resolvedImg} alt="comp" className="w-full h-full object-cover" crossOrigin="anonymous" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">No image</div>
        )}
        {/* Price pill */}
        <div className="absolute top-2 left-2 rounded-lg px-1.5 py-0.5 bg-white/90 border border-blue-500">
          <span className="text-xs font-semibold text-gray-900">{fmtCurrency(price)}</span>
        </div>

        {/* Score and pin */}
        <div className="absolute top-2 right-2 flex items-center gap-1">
          <div className="flex items-center gap-1 rounded-lg bg-white/90 px-2 py-0.5 border">
            <BarChart3 className="h-3 w-3 text-gray-700" />
            <span className="text-xs font-medium text-gray-900">{displayScore}</span>
          </div>
          <div className="rounded-md bg-white/90 p-1 border">
            <CompPinIcon className="h-4 w-4 text-gray-700" />
          </div>
        </div>

        {/* Status badge */}
        <div className="absolute bottom-2 left-2">
          <div className={`px-2 py-0.5 rounded text-[11px] font-medium ${statusChipClasses}`}>{statusLabel}</div>
        </div>
      </div>
      <div className="p-3">
        {/* Address */}
        <div className="text-[15px] font-medium text-[#121521] truncate" title={address}>{address}</div>
        <div className="text-xs text-gray-600 truncate">{[city, state, zipCode].filter(Boolean).join(', ')}</div>

        {/* Metrics grid with icons */}
        <div className="grid grid-cols-3 gap-y-2 gap-x-2 mt-2 text-xs text-gray-700">
          <div className="flex items-center gap-1"><ReiBedIcon className="h-4 w-4 text-gray-600" /><span className="font-medium">{fmt(bedrooms)} beds</span></div>
          <div className="flex items-center gap-1"><ReiBathIcon className="h-4 w-4 text-gray-600" /><span className="font-medium">{fmt(bathrooms)} baths</span></div>
          <div className="flex items-center gap-1"><ReiSqFtIcon className="h-4 w-4 text-gray-600" /><span className="font-medium">{fmt(squareFeet)} sqft</span></div>
          <div className="flex items-center gap-1"><ReiLotIcon className="h-4 w-4 text-gray-600" /><span className="font-medium">{typeof pricePerSqFt === 'number' ? `$${pricePerSqFt}/sqft` : '—'}</span></div>
          <div className="flex items-center gap-1"><ReiBuiltIcon className="h-4 w-4 text-gray-600" /><span className="font-medium">{yearBuilt ?? '—'}</span></div>
          <div className="flex items-center gap-1"><ReiCarIcon className="h-4 w-4 text-gray-600" /><span className="font-medium">{typeof distanceFromSubject === 'number' ? `${distanceFromSubject.toFixed(1)} mi` : '—'}</span></div>
        </div>

        {/* Distance chip */}
        <div className="mt-3 flex items-center justify-end">
          <div className="px-2 py-0.5 rounded border bg-white text-[11px] text-gray-700">Distance: {typeof distanceFromSubject === 'number' ? `${distanceFromSubject.toFixed(1)} mi` : '—'}</div>
        </div>
      </div>
    </div>
  )
}

export default ComparableItem


