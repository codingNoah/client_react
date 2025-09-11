import React from 'react'
import { FileText } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { DocumentItem } from '../draggable-elements/DocumentItem'

interface DocumentsSectionProps {
  docsLoading: boolean
  docsFetching: boolean
  documentCategories: any[]
}

export function DocumentsSection({ docsLoading, docsFetching, documentCategories }: DocumentsSectionProps) {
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
          
          if (list.length === 0) {
            return (
              <div className="text-sm text-muted-foreground px-1 py-2">
                No documents uploaded.
              </div>
            )
          }
          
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
}
