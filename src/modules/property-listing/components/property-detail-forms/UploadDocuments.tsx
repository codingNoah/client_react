"use client"

import type React from "react"

import { useState, useRef } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Upload, List, Grid3X3, Plus, FileText, Download, Eye, Trash2, Share, X } from "lucide-react"
import { cn } from "@/lib/utils"

const uploadSchema = z.object({
  customDocumentName: z.string().optional(),
})

type UploadFormData = z.infer<typeof uploadSchema>

interface UploadDocumentsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

interface FileUpload {
  file: File
  progress: number
  status: "uploading" | "complete" | "error"
  id: string
}

interface DocumentFile {
  name: string
  id: string
  uploadDate: string
}

const documentTypesWithFiles = [
  {
    type: "Executed Contract",
    files: [{ name: "Signed_Purchase_Agreement_123MainSt.pdf", id: "1", uploadDate: "2024-01-15" }],
  },
  {
    type: "Additional Contract",
    files: [{ name: "Addendum_Agreement_Unit12b.pdf", id: "2", uploadDate: "2024-01-14" }],
  },
  { type: "Additional Liens", files: [{ name: "Lien_Notice_00123MainSt.pdf", id: "3", uploadDate: "2024-01-13" }] },
  { type: "Amendments", files: [{ name: "Contract_Amendment_04_456OakAve.pdf", id: "4", uploadDate: "2024-01-12" }] },
  { type: "Insurance", files: [] },
  { type: "Addendums", files: [{ name: "HOA_Addendum_456OakAve.pdf", id: "5", uploadDate: "2024-01-11" }] },
  { type: "HOA and CC&R", files: [] },
  { type: "JV Agreement", files: [] },
  {
    type: "Seller Disclosures",
    files: [{ name: "Seller_Disclosure_Statement_123MainSt.pdf", id: "6", uploadDate: "2024-01-10" }],
  },
  {
    type: "Inspection Report",
    files: [{ name: "Home_Inspection_Report_07-15-2025.pdf", id: "7", uploadDate: "2024-01-09" }],
  },
  {
    type: "Non-Disclosure Agreement",
    files: [{ name: "NDA_BuyerSeller_456OakAve.pdf", id: "8", uploadDate: "2024-01-08" }],
  },
  { type: "County Tax Statement", files: [] },
  { type: "Solar", files: [{ name: "Confidentiality_Agreement_ABC_Homes.pdf", id: "9", uploadDate: "2024-01-07" }] },
  { type: "Profit & Loss (P&L)", files: [] },
  {
    type: "End Buyer EMD Receipt",
    files: [{ name: "EMD_Receipt_EndBuyer_ABC_Capital.pdf", id: "10", uploadDate: "2024-01-06" }],
  },
]

export function UploadDocumentsModal({ open, onOpenChange }: UploadDocumentsModalProps) {
  const [viewMode, setViewMode] = useState<"list" | "grid">("grid")
  const [uploadingFiles, setUploadingFiles] = useState<Record<string, FileUpload>>({})
  const [showCustomInput, setShowCustomInput] = useState(false)
  const [showUploadDialog, setShowUploadDialog] = useState<string | null>(null)

  const form = useForm<UploadFormData>({
    resolver: zodResolver(uploadSchema),
  })

  const simulateUpload = (documentType: string, file: File) => {
    const uploadId = `${documentType}-${Date.now()}`

    setUploadingFiles((prev) => ({
      ...prev,
      [uploadId]: {
        file,
        progress: 0,
        status: "uploading",
        id: uploadId,
      },
    }))

    const interval = setInterval(() => {
      setUploadingFiles((prev) => {
        const current = prev[uploadId]
        if (!current) return prev

        const newProgress = Math.min(current.progress + Math.random() * 30, 100)

        if (newProgress >= 100) {
          clearInterval(interval)
          return {
            ...prev,
            [uploadId]: {
              ...current,
              progress: 100,
              status: "complete",
            },
          }
        }

        return {
          ...prev,
          [uploadId]: {
            ...current,
            progress: newProgress,
          },
        }
      })
    }, 500)
  }

  const handleFileUpload = (documentType: string, file: File) => {
    setShowUploadDialog(null)
    simulateUpload(documentType, file)
  }

  const handleSubmit = (data: UploadFormData) => {
    console.log("Uploaded files:", uploadingFiles)
    console.log("Form data:", data)
    onOpenChange(false)
  }

  const UploadDialog = ({ documentType }: { documentType: string }) => {
    const [dragActive, setDragActive] = useState(false)
    const [uploadedFile, setUploadedFile] = useState<File | null>(null)
    const [isUploading, setIsUploading] = useState(false)
    const [uploadProgress, setUploadProgress] = useState(0)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleDrag = (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      if (e.type === "dragenter" || e.type === "dragover") {
        setDragActive(true)
      } else if (e.type === "dragleave") {
        setDragActive(false)
      }
    }

    const handleDrop = (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setDragActive(false)

      const files = e.dataTransfer.files
      if (files && files[0]) {
        handleFileSelect(files[0])
      }
    }

    const handleFileSelect = (file: File) => {
      setUploadedFile(file)
      setIsUploading(true)
      setUploadProgress(0)

      const interval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval)
            setIsUploading(false)
            return 100
          }
          return prev + Math.random() * 20
        })
      }, 200)
    }

    const handleChooseFile = () => {
      fileInputRef.current?.click()
    }

    const handleRemoveFile = () => {
      setUploadedFile(null)
      setUploadProgress(0)
      setIsUploading(false)
    }

    const handleDone = () => {
      if (uploadedFile) {
        handleFileUpload(documentType, uploadedFile)
      }
      setShowUploadDialog(null)
      setUploadedFile(null)
      setUploadProgress(0)
      setIsUploading(false)
    }

    return (
      <Dialog open={showUploadDialog === documentType} onOpenChange={() => setShowUploadDialog(null)}>
        <DialogContent
          showCloseButton={false}
          className="!w-[80vw] sm:!max-w-[70vw] max-w-none !max-h-[73vh] min-h-[73vh] bg-card text-card-foreground p-6 !flex !flex-col"
        >
          <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <DialogTitle className="text-lg font-medium">Upload "{documentType}" PDF</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div
              className={cn(
                "border-2 border-dashed rounded-lg p-12 text-center transition-all",
                dragActive ? "border-blue-400 bg-blue-50" : "border-blue-300 bg-blue-50/30",
              )}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <div className="bg-blue-200 rounded-lg p-3 w-fit mx-auto mb-4">
                <Upload className="h-6 w-6 text-blue-600" />
              </div>
              <p className="text-gray-600 mb-4">Drag to drop Files</p>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) handleFileSelect(file)
                }}
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              />
              <Button
                variant="secondary"
                className="bg-blue-200 hover:bg-blue-300 text-gray-700"
                onClick={handleChooseFile}
              >
                Choose File
              </Button>
            </div>

            {uploadedFile && (
              <div
                className={cn(
                  "border-2 border-dashed rounded-lg p-4 transition-all",
                  isUploading ? "border-blue-400 bg-blue-50" : "border-gray-300 bg-gray-50",
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-blue-500 rounded p-2">
                      <FileText className="h-5 w-5 text-white" />
                    </div>
                    <span className="text-sm font-medium text-gray-700">{uploadedFile.name}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 text-red-400 hover:text-red-600"
                    onClick={handleRemoveFile}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                {isUploading && (
                  <div className="mt-3">
                    <Progress value={uploadProgress} className="h-1" />
                    <p className="text-xs text-gray-500 mt-1">{Math.round(uploadProgress)}% uploading...</p>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-6">
            <Button variant="outline" onClick={() => setShowUploadDialog(null)} className="text-gray-600">
              Cancel
            </Button>
            <Button
              onClick={handleDone}
              disabled={!uploadedFile || isUploading}
              className={cn(uploadedFile && !isUploading ? "bg-blue-600 hover:bg-blue-700" : "bg-gray-400")}
            >
              Done
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  const UploadProgress = ({ upload }: { upload: FileUpload }) => (
    <div className="bg-white border rounded-lg p-4 mb-4">
      <div className="flex items-center gap-3 mb-2">
        <FileText className="h-5 w-5 text-blue-500 mx-auto mb-4" />
        <span className="text-sm font-medium">{upload.file.name}</span>
      </div>
      <Progress value={upload.progress} className="mb-2" />
      <div className="flex justify-between items-center">
        <span className="text-xs text-gray-500">
          {upload.status === "complete" ? "Upload complete" : `${Math.round(upload.progress)}% uploading`}
        </span>
        {upload.status === "complete" && (
          <div className="flex gap-1">
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
              <Download className="h-3 w-3" />
            </Button>
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
              <Eye className="h-3 w-3" />
            </Button>
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-red-500">
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        )}
      </div>
    </div>
  )

  const DocumentCard = ({ title, isCustom = false }: { title: string; isCustom?: boolean }) => (
    <div className="bg-gray-50 rounded-lg p-4 h-24 flex items-center justify-between hover:bg-gray-100 transition-colors">
      <span className="text-sm font-medium text-gray-700">{title}</span>
      {isCustom ? (
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 text-gray-400 hover:text-gray-600"
          onClick={() => setShowCustomInput(true)}
        >
          <Plus className="h-4 w-4" />
        </Button>
      ) : (
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => setShowUploadDialog(title)}>
          <div className="h-8 w-8 rounded-full border-2 border-gray-300 flex items-center justify-center hover:border-gray-400 transition-colors">
            <Upload className="h-4 w-4 text-gray-400" />
          </div>
        </Button>
      )}
    </div>
  )

  const ListView = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 text-sm font-medium text-gray-600 pb-2 border-b">
        <div>Document Types</div>
        <div>Files</div>
      </div>

      {documentTypesWithFiles.map((docType, index) => (
        <div key={index} className="grid grid-cols-2 gap-4 py-3 border-b border-gray-100">
          <div className="text-sm font-medium text-gray-700">{docType.type}</div>
          <div className="space-y-2">
            {docType.files.length > 0 ? (
              docType.files.map((file) => (
                <div key={file.id} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-700">{file.name}</span>
                    {docType.files.length > 1 && <span className="bg-gray-200 text-xs px-2 py-1 rounded">1+</span>}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                      <Share className="h-3 w-3" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                      <Eye className="h-3 w-3" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-red-500">
                      <Trash2 className="h-3 w-3" />
                    </Button>
                    <Button variant="outline" size="sm" className="ml-2 bg-transparent">
                      Upload
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <Button variant="outline" size="sm" onClick={() => setShowUploadDialog(docType.type)}>
                Upload
              </Button>
            )}
          </div>
        </div>
      ))}

      <div className="flex justify-center pt-4">
        <Button variant="ghost" className="text-gray-600" onClick={() => setShowCustomInput(true)}>
          Custom Documents <Plus className="h-4 w-4 ml-2" />
        </Button>
      </div>
    </div>
  )

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          showCloseButton={false}
          className="!w-[80vw] sm:!max-w-[80vw] max-w-none !max-h-[90vh] overflow-hidden !flex !flex-col"
        >
          <DialogHeader className="flex-shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <DialogTitle className="text-xl font-semibold">
                  {viewMode === "list" ? "Documents" : "Upload Documents"}
                </DialogTitle>
                <span className="text-sm text-gray-500">Saved 2 minutes Ago</span>
              </div>
              <div className="flex items-center gap-1 bg-gray-100 rounded-md p-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn("h-8 w-8 p-0", viewMode === "list" && "bg-white shadow-sm")}
                  onClick={() => setViewMode("list")}
                >
                  <List className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn("h-8 w-8 p-0", viewMode === "grid" && "bg-white shadow-sm")}
                  onClick={() => setViewMode("grid")}
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto py-4">
            {Object.values(uploadingFiles).map((upload) => (
              <UploadProgress key={upload.id} upload={upload} />
            ))}

            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
              {viewMode === "list" ? (
                <ListView />
              ) : (
                <div className="grid grid-cols-3 gap-4">
                  {documentTypesWithFiles.map((docType, index) => (
                    <DocumentCard key={`${docType.type}-${index}`} title={docType.type} />
                  ))}
                  <DocumentCard title="Custom Documents" isCustom />
                </div>
              )}

              {showCustomInput && (
                <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                  <Label htmlFor="customDocumentName">Custom Document Name</Label>
                  <Input
                    id="customDocumentName"
                    placeholder="Enter document name"
                    {...form.register("customDocumentName")}
                  />
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => setShowCustomInput(false)}>
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        const customName = form.getValues("customDocumentName")
                        if (customName) {
                          setShowCustomInput(false)
                          form.reset({ customDocumentName: "" })
                        }
                      }}
                    >
                      Add Document
                    </Button>
                  </div>
                </div>
              )}
            </form>
          </div>

          <div className="flex-shrink-0 flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={form.handleSubmit(handleSubmit)}>Save</Button>
          </div>
        </DialogContent>
      </Dialog>

      {showUploadDialog && <UploadDialog documentType={showUploadDialog} />}
    </>
  )
}
