"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  ArrowLeft,
  RotateCcw,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  Undo,
  Redo,
  Pen,
  Type,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import Cropper from "react-cropper";
import type CropperJs from "cropperjs";
import * as fabric from "fabric";

// You may need to add this to your global CSS file if you haven't already
// import "cropperjs/dist/cropper.css";

// --- COMMAND PATTERN IMPLEMENTATION ---
interface Command {
  execute: () => void;
  undo: () => void;
}
class TransformCommand implements Command {
  private oldTransforms: ImageTransforms;
  private newTransforms: ImageTransforms;
  private setTransforms: React.Dispatch<React.SetStateAction<ImageTransforms>>;
  constructor(
    o: ImageTransforms,
    n: ImageTransforms,
    s: React.Dispatch<React.SetStateAction<ImageTransforms>>,
  ) {
    this.oldTransforms = o;
    this.newTransforms = n;
    this.setTransforms = s;
  }
  execute = () => this.setTransforms(this.newTransforms);
  undo = () => this.setTransforms(this.oldTransforms);
}
class RotateCommand implements Command {
  private cropper: CropperJs;
  private degrees: number;
  constructor(c: CropperJs, d: number) {
    this.cropper = c;
    this.degrees = d;
  }
  execute = () => this.cropper.rotate(this.degrees);
  undo = () => this.cropper.rotate(-this.degrees);
}
class FlipCommand implements Command {
  private cropper: CropperJs;
  private axis: "horizontal" | "vertical";
  constructor(c: CropperJs, a: "horizontal" | "vertical") {
    this.cropper = c;
    this.axis = a;
  }
  private flip() {
    if (this.axis === "horizontal")
      this.cropper.scaleX(-this.cropper.getData().scaleX || -1);
    else this.cropper.scaleY(-this.cropper.getData().scaleY || -1);
  }
  execute = () => this.flip();
  undo = () => this.flip();
}
class ResetCommand implements Command {
  private oldTransforms: ImageTransforms;
  private oldCropperData: Cropper.Data;
  private cropper: CropperJs;
  private setTransforms: React.Dispatch<React.SetStateAction<ImageTransforms>>;
  private fullResetFunc: () => void;
  constructor(
    cr: CropperJs,
    ct: ImageTransforms,
    st: React.Dispatch<React.SetStateAction<ImageTransforms>>,
    fr: () => void,
  ) {
    this.cropper = cr;
    this.setTransforms = st;
    this.fullResetFunc = fr;
    this.oldTransforms = ct;
    this.oldCropperData = cr.getData();
  }
  execute = () => this.fullResetFunc();
  undo = () => {
    this.setTransforms(this.oldTransforms);
    this.cropper.setData(this.oldCropperData);
  };
}

// --- COMPONENT PROPS AND CONSTANTS ---
interface GlobalImageEditorProps {
  children: React.ReactNode;
  imageSrc: string;
  onSave: (imageData: string) => void;
  config?: {
    aspectRatio?: number | "free" | null;
    allowedTabs?: string[];
  };
}
interface ImageTransforms {
  brightness: number;
  contrast: number;
  saturation: number;
  vignette: number;
  filter: string;
}
const ASPECT_RATIOS = [
  { label: "Original", value: null },
  { label: "Square", value: 1 },
  { label: "4:1", value: 4 },
  { label: "3:4", value: 3 / 4 },
  { label: "16:9", value: 16 / 9 },
];
const FILTERS = [
  { name: "Original", filter: "none" },
  { name: "Studio", filter: "sepia(0.3) contrast(1.1) brightness(1.1)" },
  { name: "Spotlight", filter: "contrast(1.2) brightness(1.1) saturate(1.3)" },
  { name: "Prime", filter: "sepia(0.2) contrast(1.3) brightness(0.9)" },
  { name: "Classic", filter: "grayscale(0.2) contrast(1.1) sepia(0.1)" },
  { name: "Edge", filter: "contrast(1.4) brightness(0.9) saturate(0.8)" },
  { name: "Luminate", filter: "brightness(1.3) contrast(0.9) saturate(1.2)" },
];
const DEFAULT_TRANSFORMS: ImageTransforms = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  vignette: 0,
  filter: "none",
};

// --- THE MAIN COMPONENT ---
export default function GlobalImageEditor({
  children,
  imageSrc,
  onSave,
  config = {},
}: GlobalImageEditorProps) {
  // Core State
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("Crop");
  const [hasChanges, setHasChanges] = useState(false);
  const [selectedAspectRatio, setSelectedAspectRatio] = useState<number | null>(
    null,
  );
  const [zoomLevel, setZoomLevel] = useState(1);

  // Main state for committed transforms
  const [transforms, setTransforms] =
    useState<ImageTransforms>(DEFAULT_TRANSFORMS);
  // Temporary state for live slider previews
  const [liveTransforms, setLiveTransforms] =
    useState<ImageTransforms>(DEFAULT_TRANSFORMS);

  // Undo/Redo State
  const [undoStack, setUndoStack] = useState<Command[]>([]);
  const [redoStack, setRedoStack] = useState<Command[]>([]);
  const actionStateRef = useRef<ImageTransforms | null>(null);

  // Markup State
  const [markupTool, setMarkupTool] = useState<"pen" | "text">("pen");
  const [brushColor, setBrushColor] = useState("#ff0000");
  const [brushWidth, setBrushWidth] = useState(5);
  const [fontSize, setFontSize] = useState(48);

  // Refs
  const cropperRef = useRef<Cropper>(null);
  const finalCanvasRef = useRef<HTMLCanvasElement>(null);
  const cropperContainerRef = useRef<HTMLDivElement>(null);
  const fabricCanvasRef = useRef<HTMLCanvasElement>(null);
  const fabricInstanceRef = useRef<fabric.Canvas | null>(null);

  const allowedTabs = config.allowedTabs || [
    "Crop",
    "Filter",
    "Adjust",
    "Markup",
  ];

  // --- CORE UNDO/REDO LOGIC ---
  const executeCommand = useCallback((command: Command) => {
    command.execute();
    setUndoStack((prev) => [...prev, command]);
    setRedoStack([]);
    setHasChanges(true);
  }, []);

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const commandToUndo = undoStack[undoStack.length - 1];
    commandToUndo.undo();
    setUndoStack((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, commandToUndo]);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const commandToRedo = redoStack[redoStack.length - 1];
    commandToRedo.execute();
    setRedoStack((prev) => prev.slice(0, -1));
    setUndoStack((prev) => [...prev, commandToRedo]);
  };

  // --- STATE AND UI MANAGEMENT ---
  const resetState = useCallback(() => {
    setTransforms(DEFAULT_TRANSFORMS);
    setLiveTransforms(DEFAULT_TRANSFORMS);
    setZoomLevel(1);
    const newAspectRatio =
      typeof config.aspectRatio === "number" ? config.aspectRatio : null;
    setSelectedAspectRatio(newAspectRatio);
    fabricInstanceRef.current?.clear();

    const cropper = (cropperRef.current as any)?.cropper;
    if (cropper) {
      cropper.reset();
      cropper.setAspectRatio(newAspectRatio || NaN);
    }
    setUndoStack([]);
    setRedoStack([]);
    setHasChanges(false);
  }, [config.aspectRatio]);

  const getImageStyle = useCallback((currentTransforms: ImageTransforms) => {
    let filterValue = currentTransforms.filter;
    if (currentTransforms.filter === "none") {
      filterValue = `brightness(${currentTransforms.brightness}%) contrast(${currentTransforms.contrast}%) saturate(${currentTransforms.saturation}%)`;
    }
    return { filter: filterValue };
  }, []);

  // --- USEEFFECT HOOKS ---
  useEffect(() => {
    if (cropperContainerRef.current) {
      const style = getImageStyle(liveTransforms);
      const images = cropperContainerRef.current.querySelectorAll(
        ".cropper-canvas img, .cropper-view-box img",
      );
      images.forEach((img) => {
        (img as HTMLImageElement).style.filter = style.filter;
      });
    }
  }, [liveTransforms, getImageStyle]);

  useEffect(() => {
    setLiveTransforms(transforms);
  }, [transforms]);

  useEffect(() => {
    if (isEditorOpen) {
      resetState();
      setActiveTab(allowedTabs[0] || "Crop");
    } else if (fabricInstanceRef.current) {
      fabricInstanceRef.current.dispose();
      fabricInstanceRef.current = null;
    }
  }, [isEditorOpen, resetState]);

  // Initializes and manages the Fabric.js canvas
  useEffect(() => {
    const cropper = (cropperRef.current as any)?.cropper;
    if (
      isEditorOpen &&
      activeTab === "Markup" &&
      fabricCanvasRef.current &&
      cropper
    ) {
      if (!fabricInstanceRef.current) {
        const canvasData = cropper.getCanvasData();
        const fabricCanvas = new fabric.Canvas(fabricCanvasRef.current, {
          width: canvasData.width,
          height: canvasData.height,
        });
        fabricInstanceRef.current = fabricCanvas;
      }

      const fabricCanvas = fabricInstanceRef.current;

      // THIS IS THE CRITICAL FIX
      fabricCanvas.isDrawingMode = markupTool === "pen";
      if (fabricCanvas.isDrawingMode && fabricCanvas.freeDrawingBrush) {
        fabricCanvas.freeDrawingBrush.color = brushColor;
        fabricCanvas.freeDrawingBrush.width = brushWidth;
      }
    }
  }, [isEditorOpen, activeTab, markupTool, brushColor, brushWidth]);

  // --- EVENT HANDLERS ---
  const handleZoom = (value: number) => {
    const cropper = (cropperRef.current as any)?.cropper;
    if (cropper) {
      cropper.zoomTo(value);
      setZoomLevel(value);
      setHasChanges(true);
    }
  };
  const handleAspectRatioChange = (ratio: number | null) => {
    const cropper = (cropperRef.current as any)?.cropper;
    if (cropper) {
      setSelectedAspectRatio(ratio);
      cropper.setAspectRatio(ratio || NaN);
      setHasChanges(true);
    }
  };
  const handleTransformSliderCommit = () => {
    if (actionStateRef.current) {
      const cmd = new TransformCommand(
        actionStateRef.current,
        liveTransforms,
        setTransforms,
      );
      executeCommand(cmd);
      actionStateRef.current = null;
    }
  };
  const handleAddText = () => {
    const fabricCanvas = fabricInstanceRef.current;
    if (!fabricCanvas) return;
    const text = new fabric.IText("Type here", {
      left: fabricCanvas.width! / 2,
      top: fabricCanvas.height! / 2,
      fontFamily: "sans-serif",
      fontSize: fontSize,
      fill: brushColor,
      originX: "center",
      originY: "center",
    });
    fabricCanvas.add(text);
    fabricCanvas.setActiveObject(text);
    setHasChanges(true);
  };
  const handleCloseAttempt = () => {
    if (hasChanges) setIsConfirmOpen(true);
    else setIsEditorOpen(false);
  };
  const handleDiscardChanges = () => {
    setIsConfirmOpen(false);
    setIsEditorOpen(false);
  };
  const handleOpenChange = (open: boolean) => {
    if (open) setIsEditorOpen(true);
    else handleCloseAttempt();
  };

  const handleApply = async () => {
    const cropper = (cropperRef.current as any)?.cropper;
    if (!cropper) return;
    try {
      const fabricCanvas = fabricInstanceRef.current;
      let finalImageSource = imageSrc;

      // If there is markup, composite it with the original image first
      if (fabricCanvas && !fabricCanvas.isEmpty()) {
        const sourceImage = new Image();
        sourceImage.crossOrigin = "anonymous";
        sourceImage.src = imageSrc;
        await new Promise((res) => {
          if (sourceImage.complete) res(true);
          else sourceImage.onload = res;
        });

        const compositeCanvas = document.createElement("canvas");
        compositeCanvas.width = sourceImage.naturalWidth;
        compositeCanvas.height = sourceImage.naturalHeight;
        const compositeCtx = compositeCanvas.getContext("2d");
        if (!compositeCtx) return;

        compositeCtx.drawImage(sourceImage, 0, 0);

        const scale = sourceImage.naturalWidth / fabricCanvas.width!;
        const markupDataUrl = fabricCanvas.toDataURL({ multiplier: scale });
        const markupImage = new Image();
        markupImage.src = markupDataUrl;
        await new Promise((res) => {
          if (markupImage.complete) res(true);
          else markupImage.onload = res;
        });
        compositeCtx.drawImage(markupImage, 0, 0);
        finalImageSource = compositeCanvas.toDataURL();
      }

      // Temporarily replace the cropper image with the composited one
      cropper.replace(finalImageSource);
      await new Promise((res) => setTimeout(res, 100));

      const croppedCanvas = cropper.getCroppedCanvas({
        width: 1600,
        height: 1200,
        imageSmoothingEnabled: true,
        imageSmoothingQuality: "high",
      });

      const finalCanvas = finalCanvasRef.current;
      if (!croppedCanvas || !finalCanvas) return;

      const ctx = finalCanvas.getContext("2d");
      if (!ctx) return;
      finalCanvas.width = croppedCanvas.width;
      finalCanvas.height = croppedCanvas.height;

      ctx.filter = getImageStyle(transforms).filter;
      ctx.drawImage(croppedCanvas, 0, 0);

      if (transforms.vignette > 0) {
        const gradient = ctx.createRadialGradient(
          finalCanvas.width / 2,
          finalCanvas.height / 2,
          finalCanvas.width / 3,
          finalCanvas.width / 2,
          finalCanvas.height / 2,
          finalCanvas.width * 0.6,
        );
        gradient.addColorStop(0, "rgba(0,0,0,0)");
        gradient.addColorStop(1, `rgba(0,0,0,${transforms.vignette / 100})`);
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);
      }

      const imageData = finalCanvas.toDataURL("image/jpeg", 0.9);
      onSave(imageData);
      setIsEditorOpen(false);
    } catch (error) {
      console.error("Error applying changes:", error);
    }
  };

  const isAspectRatioLocked = typeof config.aspectRatio === "number";
  const showAspectRatios = !config.aspectRatio;

  // --- JSX RENDER ---
  return (
    <Dialog open={isEditorOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="bg-card flex h-[98vh] max-w-6xl min-w-[95vw] flex-col gap-0 overflow-hidden p-0 md:h-[90vh] lg:min-w-[75vw] lg:flex-row">
        <div
          className="bg-muted relative flex flex-1 items-center justify-center overflow-hidden"
          ref={cropperContainerRef}
        >
          <div className="text-card absolute top-4 left-4 z-20 flex gap-2 rounded-full bg-black/20 p-1">
            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-black/30"
              onClick={() => {
                const c = (cropperRef.current as any)?.cropper;
                if (c)
                  executeCommand(
                    new ResetCommand(c, transforms, setTransforms, resetState),
                  );
              }}
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-black/30"
              onClick={handleUndo}
              disabled={undoStack.length === 0}
            >
              <Undo className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-black/30"
              onClick={handleRedo}
              disabled={redoStack.length === 0}
            >
              <Redo className="h-4 w-4" />
            </Button>
          </div>
          <div className="h-full w-full">
            <Cropper
              ref={cropperRef as any}
              src={imageSrc}
              style={{ height: "100%", width: "100%" }}
              viewMode={1}
              dragMode={"move"}
              guides
              responsive
              autoCropArea={1}
              checkOrientation={false}
              ready={() => {
                if (activeTab === "Markup") setActiveTab((prev) => `${prev}`);
              }}
            />
          </div>
          <canvas
            ref={fabricCanvasRef}
            className="absolute z-10"
            style={{ pointerEvents: activeTab === "Markup" ? "auto" : "none" }}
          />
          <canvas ref={finalCanvasRef} className="hidden" />
        </div>
        <div className="bg-card flex h-[55%] w-full flex-col lg:h-auto lg:w-96">
          <div className="flex items-center justify-between border-b p-1 md:p-4">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={handleCloseAttempt}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <span className="font-medium">Edit</span>
            </div>
          </div>
          <div className="flex border-b">
            {allowedTabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === tab
                    ? "border-primary text-primary"
                    : "text-muted-foreground hover:text-muted-foreground border-transparent"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="flex-1 space-y-6 overflow-y-auto p-6">
            {activeTab === "Crop" && (
              <>
                <div className="flex items-center justify-around">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      const c = (cropperRef.current as any)?.cropper;
                      if (c) executeCommand(new RotateCommand(c, -90));
                    }}
                  >
                    <RotateCcw className="h-5 w-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      const c = (cropperRef.current as any)?.cropper;
                      if (c) executeCommand(new RotateCommand(c, 90));
                    }}
                  >
                    <RotateCw className="h-5 w-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      const c = (cropperRef.current as any)?.cropper;
                      if (c) executeCommand(new FlipCommand(c, "horizontal"));
                    }}
                  >
                    <FlipHorizontal className="h-5 w-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      const c = (cropperRef.current as any)?.cropper;
                      if (c) executeCommand(new FlipCommand(c, "vertical"));
                    }}
                  >
                    <FlipVertical className="h-5 w-5" />
                  </Button>
                </div>
                {isAspectRatioLocked ? (
                  <div>
                    <label className="mb-3 block text-sm font-medium">
                      Aspect Ratio
                    </label>
                    <Button
                      variant="default"
                      size="sm"
                      className="rounded-full px-4"
                      disabled
                    >
                      {ASPECT_RATIOS.find((r) => r.value === config.aspectRatio)
                        ?.label || `${config.aspectRatio}:1`}
                    </Button>
                  </div>
                ) : (
                  showAspectRatios && (
                    <div>
                      <label className="mb-3 block text-sm font-medium">
                        Aspect Ratio
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {ASPECT_RATIOS.map((ratio) => (
                          <Button
                            key={ratio.label}
                            variant={
                              selectedAspectRatio === ratio.value
                                ? "default"
                                : "outline"
                            }
                            size="sm"
                            className="rounded-full px-4"
                            onClick={() => handleAspectRatioChange(ratio.value)}
                          >
                            {ratio.label}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )
                )}
                <div>
                  <label className="mb-3 block text-sm font-medium">Zoom</label>
                  <Slider
                    value={[zoomLevel]}
                    onValueChange={([value]) => handleZoom(value)}
                    min={0.1}
                    max={3}
                    step={0.01}
                  />
                </div>
              </>
            )}
            {activeTab === "Filter" && (
              <div className="grid grid-cols-3 gap-4">
                {FILTERS.map((filterOption) => (
                  <button
                    key={filterOption.name}
                    onClick={() => {
                      const newTransforms = {
                        ...DEFAULT_TRANSFORMS,
                        filter: filterOption.filter,
                      };
                      executeCommand(
                        new TransformCommand(
                          transforms,
                          newTransforms,
                          setTransforms,
                        ),
                      );
                    }}
                    className={`relative overflow-hidden rounded-lg border-2 transition-colors ${transforms.filter === filterOption.filter ? "border-primary" : "hover:border-muted border-transparent"}`}
                  >
                    <img
                      src={imageSrc}
                      alt={filterOption.name}
                      className="h-full w-full object-cover"
                      style={{ filter: filterOption.filter }}
                    />
                    <div className="text-card absolute inset-x-0 bottom-0 bg-black/50 py-1 text-center text-xs">
                      {filterOption.name}
                    </div>
                  </button>
                ))}
              </div>
            )}
            {activeTab === "Adjust" && (
              <>
                {(
                  ["brightness", "contrast", "saturation", "vignette"] as const
                ).map((item) => (
                  <div key={item}>
                    <label className="mb-3 block text-sm font-medium capitalize">
                      {item}
                    </label>
                    <Slider
                      value={[liveTransforms[item]]}
                      onValueChange={([value]) =>
                        setLiveTransforms((prev) => ({
                          ...prev,
                          [item]: value,
                          filter: "none",
                        }))
                      }
                      onPointerDown={() =>
                        (actionStateRef.current = transforms)
                      }
                      onPointerUp={handleTransformSliderCommit}
                      min={
                        item === "saturation" ? 0 : item === "vignette" ? 0 : 50
                      }
                      max={
                        item === "saturation"
                          ? 200
                          : item === "vignette"
                            ? 100
                            : 150
                      }
                      step={1}
                    />
                  </div>
                ))}
              </>
            )}
            {activeTab === "Markup" && (
              <>
                <div className="flex gap-2">
                  <Button
                    onClick={() => setMarkupTool("pen")}
                    variant={markupTool === "pen" ? "secondary" : "ghost"}
                    className="flex-1 gap-2"
                  >
                    <Pen size={16} /> Pen
                  </Button>
                  <Button
                    onClick={() => setMarkupTool("text")}
                    variant={markupTool === "text" ? "secondary" : "ghost"}
                    className="flex-1 gap-2"
                  >
                    <Type size={16} /> Text
                  </Button>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium">Color</label>
                  <input
                    type="color"
                    value={brushColor}
                    onChange={(e) => setBrushColor(e.target.value)}
                    className="border-muted h-10 w-full cursor-pointer rounded-md border p-1"
                  />
                </div>
                {markupTool === "pen" ? (
                  <div className="space-y-2">
                    <label className="block text-sm font-medium">
                      Brush Thickness
                    </label>
                    <Slider
                      value={[brushWidth]}
                      onValueChange={([val]) => setBrushWidth(val)}
                      min={1}
                      max={50}
                      step={1}
                    />
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label className="block text-sm font-medium">
                      Font Size
                    </label>
                    <Slider
                      value={[fontSize]}
                      onValueChange={([val]) => setFontSize(val)}
                      min={12}
                      max={128}
                      step={1}
                    />
                    <Button
                      onClick={handleAddText}
                      variant="outline"
                      className="w-full"
                    >
                      Add Text Box
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
          <div className="mt-auto border-t p-4">
            <Button
              onClick={handleApply}
              disabled={!hasChanges}
              className="w-full rounded-lg py-3 font-bold"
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
              You have unsaved changes. Are you sure?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDiscardChanges}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Discard
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
}
