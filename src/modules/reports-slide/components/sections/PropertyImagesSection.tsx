import { useMemo } from 'react'
import { Skeleton } from "@/components/ui/skeleton"
import { setDragData } from "../dnd/payload"

interface PropertyImagesSectionProps {
  propertyData: any
  previews: any[]
}

export function PropertyImagesSection({ propertyData, previews }: PropertyImagesSectionProps) {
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

  return (
    <div className="space-y-3">
      {isLoadingImages && readyImages.length === 0 ? (
        <div className="grid grid-cols-2 gap-2">
          {[0,1,2,3].map(i => (
            <Skeleton key={i} className="aspect-square rounded-lg" />
          ))}
        </div>
      ) : readyImages.length === 0 ? (
        <div className="text-sm text-muted-foreground px-1 py-2">
          No images available for this property.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {readyImages.map((img, idx) => (
            <div
              key={idx}
              className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing relative group"
              draggable
              onDragStart={(e) => setDragData(e, { 
                kind: 'element', 
                element: { 
                  type: 'image', 
                  src: img.src, 
                  s3Key: img.s3Key, 
                  alt: `Property Image ${idx + 1}`, 
                  defaultSize: { width: 0.45, height: 0.3 },
                  // Add binding based on image index for template reuse
                  templateBinding: `property.images[${idx}]`
                } as any
              })}
              title={`Drag to canvas (bound to property.images[${idx}] for template reuse)`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.src} alt={`img-${idx}`} className="w-full h-full object-cover" />
              
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
