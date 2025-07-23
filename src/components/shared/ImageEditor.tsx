"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import { X, ArrowLeft, RotateCcw, RotateCw, FlipHorizontal, FlipVertical } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import {
    Dialog,
    DialogContent,
    DialogTrigger,
} from "@/components/ui/dialog"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import Cropper from "react-cropper"
// import "cropperjs/dist/cropper.css"

interface GlobalImageEditorProps {
    children: React.ReactNode
    imageSrc: string
    onSave: (imageData: string) => void
    config?: {
        aspectRatio?: number | "free" | null
        allowedTabs?: string[]
    }
}

interface ImageTransforms {
    brightness: number
    contrast: number
    saturation: number
    vignette: number
    filter: string
}

const ASPECT_RATIOS = [
    { label: "Original", value: null },
    { label: "Square", value: 1 },
    { label: "4:1", value: 4 },
    { label: "3:4", value: 3 / 4 },
    { label: "16:9", value: 16 / 9 },
]

const FILTERS = [
    { name: "Original", filter: "none" },
    { name: "Studio", filter: "sepia(0.3) contrast(1.1) brightness(1.1)" },
    { name: "Spotlight", filter: "contrast(1.2) brightness(1.1) saturate(1.3)" },
    { name: "Prime", filter: "sepia(0.2) contrast(1.3) brightness(0.9)" },
    { name: "Classic", filter: "muted(0.3) contrast(1.1) sepia(0.1)" },
    { name: "Edge", filter: "contrast(1.4) brightness(0.9) saturate(0.8)" },
    { name: "Luminate", filter: "brightness(1.3) contrast(0.9) saturate(1.2)" },
]

const DEFAULT_TRANSFORMS: ImageTransforms = {
    brightness: 100,
    contrast: 100,
    saturation: 100,
    vignette: 0,
    filter: "none",
}

export default function GlobalImageEditor({ children, imageSrc, onSave, config = {} }: GlobalImageEditorProps) {
    const [isEditorOpen, setIsEditorOpen] = useState(false)
    const [isConfirmOpen, setIsConfirmOpen] = useState(false)
    const [activeTab, setActiveTab] = useState("Crop")

    console.log("Image Editor Config:", config)
    console.log("activeTab:", activeTab)
    const [selectedAspectRatio, setSelectedAspectRatio] = useState<number | null>(null)
    const [hasChanges, setHasChanges] = useState(false)
    const [transforms, setTransforms] = useState<ImageTransforms>(DEFAULT_TRANSFORMS)
    const [zoomLevel, setZoomLevel] = useState(1)

    const cropperRef = useRef<Cropper>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const cropperContainerRef = useRef<HTMLDivElement>(null)

    const allowedTabs = config.allowedTabs || ["Crop", "Filter", "Adjust"]

    const resetState = useCallback(() => {
        setTransforms(DEFAULT_TRANSFORMS)
        setHasChanges(false)
        setZoomLevel(1)

        const newAspectRatio = typeof config.aspectRatio === "number" ? config.aspectRatio : null
        setSelectedAspectRatio(newAspectRatio)

        const cropper = (cropperRef.current as any)?.cropper
        if (cropper) {
            cropper.reset()
            cropper.setAspectRatio(newAspectRatio || Number.NaN)
        }
    }, [config.aspectRatio])

    const getImageStyle = useCallback(() => {
        let filterValue = transforms.filter
        if (transforms.filter === "none") {
            filterValue = `brightness(${transforms.brightness}%) contrast(${transforms.contrast}%) saturate(${transforms.saturation}%)`
        }
        // Vignette is more complex and best applied on the final canvas, but we can simulate it for preview if needed.
        return { filter: filterValue }
    }, [transforms])

    // Effect to apply filters directly to the cropper's image element for live preview
    useEffect(() => {
        if (cropperContainerRef.current) {
            const style = getImageStyle()
            const images = cropperContainerRef.current.querySelectorAll(".cropper-canvas img, .cropper-view-box img")
            images.forEach((img) => {
                ; (img as HTMLImageElement).style.filter = style.filter
            })
        }
    }, [transforms, getImageStyle])

    useEffect(() => {
        if (isEditorOpen) {
            resetState()

            if (activeTab === "Crop" || !allowedTabs.includes(activeTab)) {
                setActiveTab(allowedTabs[0] || "Crop")
            }
        }
    }, [isEditorOpen, config.aspectRatio, resetState])

    const updateTransform = useCallback((key: keyof ImageTransforms, value: any) => {
        setTransforms((prev) => ({ ...prev, [key]: value }))
        setHasChanges(true)
    }, [])

    const resetTransforms = useCallback(() => {
        resetState()
    }, [resetState])

    const handleRotate = (degrees: number) => {
        const cropper = (cropperRef.current as any)?.cropper
        if (cropper) {
            cropper.rotate(degrees)
            setHasChanges(true)
        }
    }

    const handleFlip = (direction: "horizontal" | "vertical") => {
        const cropper = (cropperRef.current as any)?.cropper
        if (cropper) {
            if (direction === "horizontal") {
                cropper.scaleX(-cropper.getData().scaleX || -1)
            } else {
                cropper.scaleY(-cropper.getData().scaleY || -1)
            }
            setHasChanges(true)
        }
    }

    const handleZoom = (value: number) => {
        const cropper = (cropperRef.current as any)?.cropper
        if (cropper) {
            const canvasData = cropper.getCanvasData()
            const { naturalWidth, naturalHeight } = canvasData
            cropper.zoomTo(value)
            setZoomLevel(value)
            setHasChanges(true)
        }
    }

    const handleAspectRatioChange = (ratio: number | null) => {
        setSelectedAspectRatio(ratio)
        const cropper = (cropperRef.current as any)?.cropper
        if (cropper) {
            cropper.setAspectRatio(ratio || Number.NaN) // Use NaN for free aspect ratio
            setHasChanges(true)
        }
    }

    const handleApply = async () => {
        const cropper = (cropperRef.current as any)?.cropper
        if (!cropper) return

        try {
            const croppedCanvas = cropper.getCroppedCanvas({
                width: 1600, // Higher resolution output
                height: 1200,
                imageSmoothingEnabled: true,
                imageSmoothingQuality: "high",
            })

            if (!croppedCanvas) return

            const finalCanvas = canvasRef.current
            if (!finalCanvas) return

            const ctx = finalCanvas.getContext("2d")
            if (!ctx) return

            finalCanvas.width = croppedCanvas.width
            finalCanvas.height = croppedCanvas.height

            const style = getImageStyle()
            ctx.filter = style.filter

            // Apply vignette if needed
            if (transforms.vignette > 0) {
                ctx.drawImage(croppedCanvas, 0, 0)
                const gradient = ctx.createRadialGradient(
                    finalCanvas.width / 2,
                    finalCanvas.height / 2,
                    finalCanvas.width / 3,
                    finalCanvas.width / 2,
                    finalCanvas.height / 2,
                    finalCanvas.width / 1.5,
                )
                gradient.addColorStop(0, `rgba(0,0,0,0)`)
                gradient.addColorStop(1, `rgba(0,0,0,${transforms.vignette / 100})`)
                ctx.fillStyle = gradient
                ctx.fillRect(0, 0, finalCanvas.width, finalCanvas.height)
            } else {
                ctx.drawImage(croppedCanvas, 0, 0)
            }

            const imageData = finalCanvas.toDataURL("image/jpeg", 0.9)
            onSave(imageData)
            setIsEditorOpen(false) // Close editor on save
        } catch (error) {
            console.error("Error applying changes:", error)
        }
    }

    const handleCloseAttempt = () => {
        if (hasChanges) {
            setIsConfirmOpen(true)
        } else {
            setIsEditorOpen(false)
        }
    }

    const handleDiscardChanges = () => {
        setIsConfirmOpen(false)
        setIsEditorOpen(false)
        resetState()
    }
    const handleOpenChange = (open: boolean) => {
        if (open) {
            // This is the missing piece: command the dialog to open when triggered
            setIsEditorOpen(true);
        } else {
            // When the dialog wants to close, use your existing logic
            handleCloseAttempt();
        }
    };
    const showAspectRatios =
        config.aspectRatio === "free" || config.aspectRatio === null || config.aspectRatio === undefined
    const isAspectRatioLocked = typeof config.aspectRatio === "number"

    return (
        <Dialog open={isEditorOpen} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="bg-card p-0 min-w-[95vw] lg:min-w-[75vw] max-w-6xl h-[98vh] md:h-[90vh] flex flex-col lg:flex-row overflow-hidden gap-0">
                {/* Image Preview Panel */}
                <div className="flex-1 bg-muted relative flex items-center justify-center p-4 overflow-hidden">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 left-4 bg-black/20 hover:bg-black/30 text-card rounded-full z-10"
                        onClick={resetTransforms}
                    >
                        <RotateCcw className="w-4 h-4" />
                    </Button>

                    <div ref={cropperContainerRef} className="w-full h-full">
                        <Cropper
                            ref={cropperRef as any}
                            src={imageSrc}
                            style={{ height: "100%", width: "100%" }}
                            initialAspectRatio={isAspectRatioLocked ? (config.aspectRatio as number) : undefined}
                            aspectRatio={isAspectRatioLocked ? config.aspectRatio : selectedAspectRatio ?? undefined}
                            viewMode={1} // Restrict crop box to be within the canvas
                            dragMode={"move"}
                            guides={true}
                            center={true}
                            highlight={true}
                            background={true}
                            responsive={true}
                            autoCropArea={1}
                            checkOrientation={false}
                            cropend={() => setHasChanges(true)}
                        />
                    </div>

                    <canvas ref={canvasRef} className="hidden" />
                </div>

                {/* Control Panel */}
                <div className="w-full h-[55%] lg:h-auto lg:w-96 bg-card flex flex-col">
                    {/* Header */}
                    <div className="flex items-center justify-between p-1 md:p-4 border-b">
                        <div className="flex items-center gap-3">
                            <Button variant="ghost" size="icon" onClick={handleCloseAttempt}>
                                <ArrowLeft className="w-4 h-4" />
                            </Button>
                            <span className="font-medium">Edit</span>
                        </div>
                        {/* <Button variant="ghost" size="icon" onClick={handleCloseAttempt}>
              <X className="w-4 h-4" />
            </Button> */}
                    </div>

                    {/* Tab Navigation */}
                    <div className="flex border-b">
                        {allowedTabs.map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`flex-1 py-2 px-4 text-sm font-medium border-b-2 transition-colors ${activeTab === tab
                                    ? "border-primary text-primary"
                                    : "border-transparent text-muted-foreground hover:text-muted-foreground"
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    {/* Tab Content */}
                    <div className="flex-1 p-6 overflow-y-auto space-y-6">
                        {activeTab === "Crop" && (
                            <>
                                {/* Transform Icons */}
                                <div className="flex items-center justify-around">
                                    <Button variant="ghost" size="icon" onClick={() => handleRotate(-90)}>
                                        <RotateCcw className="w-5 h-5" />
                                    </Button>
                                    <Button variant="ghost" size="icon" onClick={() => handleRotate(90)}>
                                        <RotateCw className="w-5 h-5" />
                                    </Button>
                                    <Button variant="ghost" size="icon" onClick={() => handleFlip("horizontal")}>
                                        <FlipHorizontal className="w-5 h-5" />
                                    </Button>
                                    <Button variant="ghost" size="icon" onClick={() => handleFlip("vertical")}>
                                        <FlipVertical className="w-5 h-5" />
                                    </Button>
                                </div>

                                {/* Aspect Ratio */}
                                {isAspectRatioLocked ? (
                                    <div>
                                        <label className="block text-sm font-medium mb-3">Aspect Ratio</label>
                                        <div className="flex flex-wrap gap-2">
                                            <Button
                                                variant="default"
                                                size="sm"
                                                className="rounded-full px-4 bg-primary hover:bg-primary/80"
                                                disabled
                                            >
                                                {ASPECT_RATIOS.find((r) => r.value === config.aspectRatio)?.label || `${config.aspectRatio}:1`}
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    showAspectRatios && (
                                        <div>
                                            <label className="block text-sm font-medium mb-3">Aspect Ratio</label>
                                            <div className="flex flex-wrap gap-2">
                                                {ASPECT_RATIOS.map((ratio) => (
                                                    <Button
                                                        key={ratio.label}
                                                        variant={selectedAspectRatio === ratio.value ? "default" : "outline"}
                                                        size="sm"
                                                        className={`rounded-full px-4 ${selectedAspectRatio === ratio.value ? "bg-primary hover:bg-primary/80" : ""}`}
                                                        onClick={() => handleAspectRatioChange(ratio.value)}
                                                    >
                                                        {ratio.label}
                                                    </Button>
                                                ))}
                                            </div>
                                        </div>
                                    )
                                )}

                                {/* Zoom */}
                                <div>
                                    <label className="block text-sm font-medium mb-3">Zoom</label>
                                    <Slider
                                        value={[zoomLevel]}
                                        onValueChange={([value]) => handleZoom(value)}
                                        min={0.1}
                                        max={3}
                                        step={0.01}
                                        className="w-full"
                                    />
                                </div>
                            </>
                        )}

                        {activeTab === "Filter" && (
                            <div className="grid grid-cols-3 sm:grid-cols-3 gap-4">
                                {FILTERS.map((filterOption) => (
                                    <button
                                        key={filterOption.name}
                                        onClick={() => {
                                            updateTransform("filter", filterOption.filter)
                                            if (filterOption.filter !== "none") {
                                                setTransforms((prev) => ({
                                                    ...prev,
                                                    filter: filterOption.filter,
                                                    brightness: 100,
                                                    contrast: 100,
                                                    saturation: 100,
                                                    vignette: 0,
                                                }))
                                            }
                                        }}
                                        className={`relative rounded-lg overflow-hidden border-2 transition-colors ${transforms.filter === filterOption.filter
                                            ? "border-prbg-primary"
                                            : "border-transparent hover:border-muted"
                                            }`}
                                    >
                                        <img
                                            src={imageSrc || "/placeholder.svg"}
                                            alt={filterOption.name}
                                            className="w-full h-full object-center lg:24 object-cover"
                                            style={{ filter: filterOption.filter }}
                                        />
                                        <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-card text-center text-xs py-1">
                                            {filterOption.name}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}

                        {activeTab === "Adjust" && (
                            <>
                                <div>
                                    <label className="block text-sm font-medium mb-3">Brightness</label>
                                    <Slider
                                        value={[transforms.brightness]}
                                        onValueChange={([value]) => {
                                            updateTransform("brightness", value)
                                            updateTransform("filter", "none")
                                        }}
                                        min={50}
                                        max={150}
                                        step={1}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-3">Contrast</label>
                                    <Slider
                                        value={[transforms.contrast]}
                                        onValueChange={([value]) => {
                                            updateTransform("contrast", value)
                                            updateTransform("filter", "none")
                                        }}
                                        min={50}
                                        max={150}
                                        step={1}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-3">Saturation</label>
                                    <Slider
                                        value={[transforms.saturation]}
                                        onValueChange={([value]) => {
                                            updateTransform("saturation", value)
                                            updateTransform("filter", "none")
                                        }}
                                        min={0}
                                        max={200}
                                        step={1}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-3">Vignette</label>
                                    <Slider
                                        value={[transforms.vignette]}
                                        onValueChange={([value]) => {
                                            updateTransform("vignette", value)
                                            updateTransform("filter", "none")
                                        }}
                                        min={0}
                                        max={100}
                                        step={1}
                                    />
                                </div>
                            </>
                        )}
                    </div>

                    {/* Apply Button */}
                    <div className="p-4 border-t mt-auto">
                        <Button
                            onClick={handleApply}
                            disabled={!hasChanges}
                            className="w-full bg-primary hover:bg-primary/80 disabled:bg-muted  font-bold py-3 rounded-lg"
                        >
                            Apply
                        </Button>
                    </div>
                </div>
            </DialogContent>
            <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Discard changes?</AlertDialogTitle>
                        <AlertDialogDescription>
                            You have unsaved changes. Are you sure you want to discard them and close the editor?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDiscardChanges} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            Discard
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </Dialog>
    )
}
