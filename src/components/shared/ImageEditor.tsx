"use client";

import { useState, useRef, useEffect, useCallback } from "react";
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
  Crop,
  X,
  Check,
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
import { fabric } from "fabric";
import Cropper from "cropperjs";

// --- PROPS AND CONSTANTS ---
interface GlobalImageEditorProps {
  children: React.ReactNode;
  imageSrc: string;
  onSave: (imageData: string) => void;
  config?: { aspectRatio?: number | "free" | null; allowedTabs?: string[] };
}

interface UiAdjustmentValues {
  brightness: number;
  contrast: number;
  saturation: number;
  vignette: number;
}

const ASPECT_RATIOS = [
  { label: "Original", value: null },
  { label: "Square", value: 1 },
  { label: "4:3", value: 4 / 3 },
  { label: "3:4", value: 3 / 4 },
  { label: "16:9", value: 16 / 9 },
  { label: "9:16", value: 9 / 16 },
];

// Replace the old FILTERS constant
const FILTERS = [
  {
    name: "Original",
    values: { brightness: 100, contrast: 100, saturation: 100, vignette: 0 },
  },
  {
    name: "Studio",
    values: { brightness: 110, contrast: 115, saturation: 110, vignette: 15 },
  },
  {
    name: "Spotlight",
    values: { brightness: 120, contrast: 105, saturation: 125, vignette: 20 },
  },
  {
    name: "Prime",
    values: { brightness: 105, contrast: 120, saturation: 100, vignette: 5 },
  },
  {
    name: "Classic",
    values: { brightness: 100, contrast: 100, saturation: 90, vignette: 0 },
  },
  {
    name: "Luminate",
    values: { brightness: 125, contrast: 100, saturation: 105, vignette: 0 },
  },
];
const DEFAULT_ADJUSTMENT_VALUES: UiAdjustmentValues = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  vignette: 0,
};

// --- THE MAIN UI-ONLY COMPONENT ---
export default function GlobalImageEditor({
  children,
  imageSrc,
  onSave,
  config = {},
}: GlobalImageEditorProps) {
  // --- STATE MANAGEMENT ---

  // Dialog and UI visibility state
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isCropViewActive, setIsCropViewActive] = useState(false);
  const [isAddingText, setIsAddingText] = useState(false);

  // Editor tab and tool state
  const [activeTab, setActiveTab] = useState("Crop");
  const [markupTool, setMarkupTool] = useState<"pen" | "text">("pen");

  // Image and canvas state
  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
  const [canvasContainerNode, setCanvasContainerNode] =
    useState<HTMLDivElement | null>(null);
  const [canvasNode, setCanvasNode] = useState<HTMLCanvasElement | null>(null);

  // History (Undo/Redo) state
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // UI control values state
  const [adjustmentValues, setAdjustmentValues] = useState<UiAdjustmentValues>(
    DEFAULT_ADJUSTMENT_VALUES,
  );
  const [activeFilterName, setActiveFilterName] = useState("Original");
  const [brushColor, setBrushColor] = useState("#ff0000");
  const [brushWidth, setBrushWidth] = useState(5);
  const [fontSize, setFontSize] = useState(48);
  const [zoomValue, setZoomValue] = useState(1);
  const [selectedAspectRatioValue, setSelectedAspectRatioValue] = useState<
    number | null
  >(null);

  // --- REFS ---

  // Refs for library instances and DOM elements
  const imageRef = useRef<HTMLImageElement>(null);
  const cropperRef = useRef<Cropper | null>(null);
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null);

  // Refs for managing values and timers without causing re-renders
  const liveValuesRef = useRef<UiAdjustmentValues>(DEFAULT_ADJUSTMENT_VALUES);
  const filterTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // --- DERIVED STATE & CONFIG ---

  const allowedTabs = config.allowedTabs || [
    "Crop",
    "Filter",
    "Adjust",
    "Markup",
  ];
  const isAspectRatioLocked = typeof config.aspectRatio === "number";

  // --- CALLBACKS ---

  // Callback refs to get node instances
  const canvasContainerCallbackRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (node) {
        setCanvasContainerNode(node);
      }
    },
    [],
  );

  const canvasCallbackRef = useCallback((node: HTMLCanvasElement | null) => {
    if (node) {
      setCanvasNode(node);
    }
  }, []);

  // History management functions
  const saveState = useCallback(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const currentState = JSON.stringify(canvas.toJSON());
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(currentState);

    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [history, historyIndex]);

  const loadCanvasState = useCallback((state: string) => {
    const canvas = fabricCanvasRef.current;
    if (!canvas || !state) return;

    canvas.loadFromJSON(state, () => {
      canvas.forEachObject((obj) => {
        obj.selectable = false;
        obj.evented = false;
        obj.hoverCursor = "default";
      });
      canvas.renderAll();
    });
  }, []);

  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      loadCanvasState(history[newIndex]);
    }
  }, [history, historyIndex, loadCanvasState]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      loadCanvasState(history[newIndex]);
    }
  }, [history, historyIndex, loadCanvasState]);

  const handleReset = useCallback(() => {
    if (history.length > 0) {
      const initialState = history[0];
      loadCanvasState(initialState);

      setHistory([initialState]);
      setHistoryIndex(0);
    }
  }, [history, loadCanvasState]);

  // --- HANDLERS & LOGIC ---

  // Resets the UI state to its default values
  const resetUiState = () => {
    setActiveTab("Crop");
    setIsCropViewActive(false);
    setMarkupTool("pen");
    setActiveFilterName("Original");
    setAdjustmentValues(DEFAULT_ADJUSTMENT_VALUES);
    setBrushColor("#ff0000");
    setBrushWidth(5);
    setFontSize(48);
    setZoomValue(1);
  };

  // Commits a slider value change to history
  const commit = (key: keyof UiAdjustmentValues, v: number) => {
    setAdjustmentValues((prev) => ({ ...prev, [key]: v }));
    setActiveFilterName("Custom");
    saveState(); // your undo history
  };

  // Handlers for undoable image transformations
  const handleRotate = (degrees: number) => {
    const canvas = fabricCanvasRef.current;
    const image = canvas?.getObjects()[0] as fabric.Image;
    if (!image) return;

    const newAngle = image.angle! + degrees;
    image.rotate(newAngle).center();

    canvas!.renderAll();
    saveState();
  };

  const handleFlip = (axis: "X" | "Y") => {
    const canvas = fabricCanvasRef.current;
    const image = canvas?.getObjects()[0] as fabric.Image;
    if (!image) return;

    image.set(`flip${axis}`, !image[`flip${axis}`]).center();

    canvas!.renderAll();
    saveState();
  };

  // Handlers for the dedicated crop view
  const enterCropView = () => {
    const canvas = fabricCanvasRef.current;
    const image = canvas?.getObjects()[0] as fabric.Image;
    if (!canvas || !image) return;

    const imageBounds = image.getBoundingRect();
    const dataURL = canvas.toDataURL({
      format: "png",
      quality: 1,
      left: imageBounds.left,
      top: imageBounds.top,
      width: imageBounds.width,
      height: imageBounds.height,
    });

    setCropImageSrc(dataURL);

    const defaultRatio = isAspectRatioLocked ? config.aspectRatio : null;
    setSelectedAspectRatioValue(defaultRatio);

    setIsCropViewActive(true);
  };

  const acceptCrop = () => {
    if (!cropperRef.current) return;

    const croppedCanvas = cropperRef.current.getCroppedCanvas();
    if (!croppedCanvas) return;
    const croppedImageData = croppedCanvas.toDataURL("image/png");

    cropperRef.current.destroy();
    cropperRef.current = null;
    setIsCropViewActive(false);

    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    fabric.Image.fromURL(croppedImageData, (newImg) => {
      canvas.clear();
      const containerWidth = canvas.getWidth();
      const containerHeight = canvas.getHeight();
      const imgAspect = newImg.width! / newImg.height!;
      const canvasAspect = containerWidth / containerHeight;
      const scale =
        imgAspect > canvasAspect
          ? containerWidth / newImg.width!
          : containerHeight / newImg.height!;
      newImg.set({
        scaleX: scale,
        scaleY: scale,
        selectable: false,
        evented: false,
      });
      canvas.centerObject(newImg);
      canvas.add(newImg);
      canvas.renderAll();
      saveState();
    });
  };

  const cancelCrop = () => {
    if (cropperRef.current) {
      cropperRef.current.destroy();
      cropperRef.current = null;
    }
    setIsCropViewActive(false);
    setCropImageSrc(null);
  };

  // Handler for adding new text objects
  const handleAddText = () => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const text = new fabric.IText("New Text", {
      left: canvas.getWidth() / 2,
      top: canvas.getHeight() / 2,
      originX: "center",
      originY: "center",
      fontSize: fontSize,
      fill: brushColor,
      fontFamily: "sans-serif",
      padding: 7,
      stroke: "#ffffff",
      strokeWidth: 0.5,
      paintFirst: "stroke",
    });

    canvas.add(text);
    canvas.setActiveObject(text);
    text.enterEditing();
    text.selectAll();
    saveState();
  };

  // Handlers for dialog visibility and final save/discard actions
  const handleApply = () => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    canvas.discardActiveObject();
    canvas.renderAll();

    const allObjects = canvas.getObjects();
    if (allObjects.length === 0) return;

    const boundingBox = new fabric.Group(allObjects).getBoundingRect();

    const imageDataUrl = canvas.toDataURL({
      format: "jpeg",
      quality: 0.9,
      left: boundingBox.left,
      top: boundingBox.top,
      width: boundingBox.width,
      height: boundingBox.height,
    });

    onSave(imageDataUrl);
    setIsEditorOpen(false);
  };

  const handleCloseAttempt = () => {
    if (historyIndex > 0) {
      setIsConfirmOpen(true);
    } else {
      setIsEditorOpen(false);
    }
  };

  const handleDiscardConfirm = () => {
    setIsConfirmOpen(false);
    setIsEditorOpen(false);
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      handleCloseAttempt();
    } else {
      setIsEditorOpen(true);
    }
  };

  // --- SIDE EFFECTS ---

  // Effect for initializing and cleaning up the main Fabric.js canvas
  useEffect(() => {
    if (!isEditorOpen || !canvasNode || !canvasContainerNode) {
      return;
    }

    const canvas = new fabric.Canvas(canvasNode, {
      selection: false,
    });
    fabricCanvasRef.current = canvas;

    fabric.Image.fromURL(
      imageSrc,
      (img) => {
        const updateImageDisplay = () => {
          if (!canvas || !img) return;

          const containerWidth = canvasContainerNode.offsetWidth;
          const containerHeight = canvasContainerNode.offsetHeight;

          canvas.setWidth(containerWidth);
          canvas.setHeight(containerHeight);

          const imageAspectRatio = img.width! / img.height!;
          const canvasAspectRatio = containerWidth / containerHeight;

          const scaleFactor =
            imageAspectRatio > canvasAspectRatio
              ? containerWidth / img.width!
              : containerHeight / img.height!;

          img.set({
            scaleX: scaleFactor,
            scaleY: scaleFactor,
            left: (containerWidth - img.width! * scaleFactor) / 2,
            top: (containerHeight - img.height! * scaleFactor) / 2,
            selectable: false,
            evented: false,
            hoverCursor: "default",
          });

          canvas.clear();
          canvas.add(img);
          canvas.renderAll();
        };

        updateImageDisplay();

        const initialState = JSON.stringify(canvas.toJSON());
        setHistory([initialState]);
        setHistoryIndex(0);

        const resizeObserver = new ResizeObserver(updateImageDisplay);
        resizeObserver.observe(canvasContainerNode);

        return () => {
          resizeObserver.disconnect();
        };
      },
      { crossOrigin: "anonymous" },
    );

    return () => {
      if (fabricCanvasRef.current) {
        (fabricCanvasRef.current as any).__isDisposed = true;
        fabricCanvasRef.current.dispose();
        fabricCanvasRef.current = null;
      }
      setHistory([]);
      setHistoryIndex(-1);
    };
  }, [isEditorOpen, imageSrc, canvasNode, canvasContainerNode]);

  // Effect to manage the Cropper.js instance lifecycle
  useEffect(() => {
    if (isCropViewActive && imageRef.current && cropImageSrc) {
      const cropper = new Cropper(imageRef.current, {
        aspectRatio: selectedAspectRatioValue || NaN,
        viewMode: 1,
        dragMode: "move",
        autoCropArea: 0.8,
        responsive: true,
        center: true,
        guides: true,
        highlight: true,
        background: true,
        ready() {
          if (imageRef.current) imageRef.current.style.opacity = "1";
        },
      });
      cropperRef.current = cropper;
    }

    return () => {
      if (cropperRef.current) {
        cropperRef.current.destroy();
        cropperRef.current = null;
      }
    };
  }, [isCropViewActive, cropImageSrc]);

  // Effect to debounce filter and adjustment application for performance
  useEffect(() => {
    if (filterTimeoutRef.current) {
      clearTimeout(filterTimeoutRef.current);
    }

    filterTimeoutRef.current = setTimeout(() => {
      const canvas = fabricCanvasRef.current;
      if (!canvas) return;
      const image = canvas?.getObjects()[0] as fabric.Image;
      if (!image) return;

      image.filters = [
        new fabric.Image.filters.Brightness({
          brightness: (adjustmentValues.brightness - 100) / 100,
        }),
        new fabric.Image.filters.Contrast({
          contrast: (adjustmentValues.contrast - 100) / 100,
        }),
        new fabric.Image.filters.Saturation({
          saturation: (adjustmentValues.saturation - 100) / 100,
        }),
      ];

      image.applyFilters();
      canvas.renderAll();
    }, 40);

    return () => {
      if (filterTimeoutRef.current) {
        clearTimeout(filterTimeoutRef.current);
      }
    };
  }, [adjustmentValues]);

  // Effect to manage canvas interactivity based on the selected markup tool
  useEffect(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const handleObjectModified = () => {
      saveState();
    };

    const cleanup = () => {
      if (!canvas || (canvas as any).__isDisposed) {
        return;
      }
      canvas.isDrawingMode = false;
      canvas.off("path:created", handleObjectModified);
      canvas.off("object:modified", handleObjectModified);
      canvas.off("text:editing:exited", handleObjectModified);
      canvas.forEachObject((obj) => {
        if (obj !== canvas.getObjects()[0]) {
          obj.selectable = false;
          obj.evented = false;
        }
      });
      canvas.discardActiveObject().renderAll();
    };

    if (activeTab !== "Markup" || isCropViewActive) {
      cleanup();
      return;
    }

    canvas.forEachObject((obj) => {
      if (obj !== canvas.getObjects()[0]) {
        obj.selectable = true;
        obj.evented = true;
      }
    });

    canvas.on("object:modified", handleObjectModified);
    canvas.on("text:editing:exited", handleObjectModified);

    if (markupTool === "pen") {
      canvas.isDrawingMode = true;
      canvas.freeDrawingBrush.width = brushWidth;
      canvas.freeDrawingBrush.color = brushColor;
      canvas.on("path:created", handleObjectModified);
    } else {
      canvas.isDrawingMode = false;
    }

    return cleanup;
  }, [
    activeTab,
    markupTool,
    brushColor,
    brushWidth,
    saveState,
    isCropViewActive,
  ]);

  // Effect to reset UI state when the editor is opened
  useEffect(() => {
    if (isEditorOpen) {
      resetUiState();
    }
  }, [isEditorOpen]);

  // Effect to fix Fabric.js IText textarea placement (runs only once)
  useEffect(() => {
    const original = fabric.IText.prototype.initHiddenTextarea;
    fabric.IText.prototype.initHiddenTextarea = function () {
      original.call(this);
      const dialogContent = document.getElementById("fabric-dialog-content");
      if (dialogContent && this.hiddenTextarea) {
        dialogContent.appendChild(this.hiddenTextarea);
      }
    };
  }, []);
  // --- RENDER METHODS FOR UI PANELS ---

  const MainControlPanel = () => {
    const handleFilterClick = (filter: (typeof FILTERS)[0]) => {
      setActiveFilterName(filter.name);
      setAdjustmentValues(filter.values);
      setTimeout(() => saveState(), 50);
    };

    const handleSliderChange = (
      key: keyof UiAdjustmentValues,
      value: number,
    ) => {
      setAdjustmentValues((prev) => ({ ...prev, [key]: value }));
      setActiveFilterName("Custom");
    };

    const handleSliderCommit = () => {
      saveState();
    };

    return (
      <div className="flex h-full flex-col">
        <div className="flex border-b">
          {allowedTabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 border-b-2 px-4 py-2 text-sm font-medium transition-colors ${activeTab === tab ? "border-primary text-primary" : "text-muted-foreground hover:text-muted-foreground border-transparent"}`}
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
                  onClick={() => handleRotate(-90)}
                >
                  <RotateCcw className="h-5 w-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleRotate(90)}
                >
                  <RotateCw className="h-5 w-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleFlip("X")}
                >
                  <FlipHorizontal className="h-5 w-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleFlip("Y")}
                >
                  <FlipVertical className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="icon" onClick={enterCropView}>
                  <Crop className="h-5 w-5" />
                </Button>
              </div>
              <p className="text-muted-foreground text-center text-xs">
                Click the crop icon to adjust framing and zoom.
              </p>
            </>
          )}
          {activeTab === "Filter" && (
            <div className="grid grid-cols-3 gap-4">
              {FILTERS.map((f) => (
                <button
                  key={f.name}
                  onClick={() => handleFilterClick(f)}
                  className={`relative overflow-hidden rounded-lg border-2 transition-colors ${activeFilterName === f.name ? "border-primary" : "hover:border-muted border-transparent"}`}
                >
                  <img
                    src={imageSrc}
                    alt={f.name}
                    className="h-full w-full object-cover"
                    style={{
                      filter: `brightness(${f.values.brightness}%) contrast(${f.values.contrast}%) saturate(${f.values.saturation}%)`,
                    }}
                  />
                  <div className="text-card absolute inset-x-0 bottom-0 bg-black/50 py-1 text-center text-xs">
                    {f.name}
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
                    key={item} // stable mount
                    defaultValue={[adjustmentValues[item]]}
                    onValueChange={([v]) => {
                      liveValuesRef.current[item] = v;
                    }}
                    onValueCommit={([v]) => commit(item, v)} // single React update
                    min={item === "vignette" || item === "saturation" ? 0 : 50}
                    max={
                      item === "vignette"
                        ? 100
                        : item === "saturation"
                          ? 200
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
                <div className="space-y-4">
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
                  </div>
                  {/* This is the new, explicit button for adding text */}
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
            disabled={historyIndex <= 0}
            className="w-full rounded-lg py-3 font-bold"
          >
            Apply
          </Button>
        </div>
      </div>
    );
  };
  // Replace the entire CropControlPanel component with this one
  const CropControlPanel = () => {
    const handleAspectRatioChange = (ratio: number | null) => {
      setSelectedAspectRatioValue(ratio);
      if (cropperRef.current) {
        // Use NaN for free aspect ratio, which is what Cropper.js expects
        cropperRef.current.setAspectRatio(ratio || NaN);
      }
    };

    return (
      <div className="flex h-full flex-col">
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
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
            <div>
              <label className="mb-3 block text-sm font-medium">
                Aspect Ratio
              </label>
              <div className="flex flex-wrap gap-2">
                {ASPECT_RATIOS.map((r) => (
                  <Button
                    key={r.label}
                    onClick={() => handleAspectRatioChange(r.value)}
                    variant={
                      selectedAspectRatioValue === r.value
                        ? "default"
                        : "outline"
                    }
                    size="sm"
                    className="rounded-full px-4"
                  >
                    {r.label}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="mt-auto flex justify-end gap-2 border-t p-4">
          {/* The accept button is now in the main header, handled globally */}
        </div>
      </div>
    );
  };
  return (
    <Dialog open={isEditorOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent
        id="fabric-dialog-content"
        className="bg-card flex h-[98vh] max-w-6xl min-w-[95vw] flex-col gap-0 overflow-hidden p-0 md:h-[90vh] lg:min-w-[75vw] lg:flex-row"
      >
        {/* Main Editor View */}
        <div
          ref={canvasContainerCallbackRef}
          className="bg-muted relative h-full w-full flex-1"
        >
          {/* ... (The inner content of the editor view remains the same) ... */}
          <div className="text-card absolute top-4 left-4 z-20 flex gap-2 rounded-full bg-black/20 p-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleReset}
              disabled={historyIndex <= 0 || isCropViewActive}
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleUndo}
              disabled={historyIndex <= 0 || isCropViewActive}
            >
              <Undo className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleRedo}
              disabled={historyIndex >= history.length - 1 || isCropViewActive}
            >
              <Redo className="h-4 w-4" />
            </Button>
          </div>

          {/* Conditionally render Fabric.js canvas or Cropper.js image */}
          <div
            className="h-full w-full"
            style={{ display: isCropViewActive ? "none" : "block" }}
          >
            <canvas
              ref={canvasCallbackRef}
              style={{ display: isCropViewActive ? "none" : "block" }}
            />
          </div>
          {isCropViewActive && (
            <div className="h-full w-full">
              <img
                ref={imageRef}
                src={cropImageSrc || ""}
                alt="Image for cropping"
                style={{
                  display: "block",
                  maxWidth: "100%",
                  maxHeight: "100%",
                  opacity: 0, // Hidden until Cropper is ready
                }}
              />
            </div>
          )}
        </div>
        <div className="bg-card flex h-[55%] w-full flex-col lg:h-auto lg:w-96">
          <div className="flex items-center justify-between border-b p-1 md:p-4">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={isCropViewActive ? cancelCrop : handleCloseAttempt}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <span className="font-medium">
                {isCropViewActive ? "Crop Image" : "Edit Image"}
              </span>
            </div>
            {isCropViewActive && (
              <Button size="icon" onClick={acceptCrop}>
                <Check className="h-4 w-4" />
              </Button>
            )}
          </div>
          {isCropViewActive ? <CropControlPanel /> : <MainControlPanel />}
        </div>

        {/* Wire up the confirmation dialog */}
        <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Discard changes?</AlertDialogTitle>
              <AlertDialogDescription>
                You have unsaved changes. Are you sure you want to discard them?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDiscardConfirm}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Discard
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DialogContent>
    </Dialog>
  );
}
