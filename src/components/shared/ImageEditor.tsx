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

const FILTERS = [
  { name: "Original", css: "none" },
  { name: "Studio", css: "sepia(0.3) contrast(1.1) brightness(1.1)" },
  { name: "Spotlight", css: "contrast(1.2) brightness(1.1) saturate(1.3)" },
  { name: "Prime", css: "sepia(0.2) contrast(1.3) brightness(0.9)" },
  { name: "Classic", css: "grayscale(0.2) contrast(1.1) sepia(0.1)" },
  { name: "Edge", css: "contrast(1.4) brightness(0.9) saturate(0.8)" },
  { name: "Luminate", css: "brightness(1.3) contrast(0.9) saturate(1.2)" },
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
  // State for managing the dialog visibility
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  // State for managing the UI interaction
  const [activeTab, setActiveTab] = useState("Crop");
  const [isCropViewActive, setIsCropViewActive] = useState(false);
  const [markupTool, setMarkupTool] = useState<"pen" | "text">("pen");
  const [activeFilterName, setActiveFilterName] = useState("Original");

  // State for UI control values
  const [adjustmentValues, setAdjustmentValues] = useState<UiAdjustmentValues>(
    DEFAULT_ADJUSTMENT_VALUES,
  );
  const [brushColor, setBrushColor] = useState("#ff0000");
  const [brushWidth, setBrushWidth] = useState(5);
  const [fontSize, setFontSize] = useState(48);
  const [zoomValue, setZoomValue] = useState(1);
  const [selectedAspectRatioValue, setSelectedAspectRatioValue] = useState<
    number | null
  >(null);

  // Canvas and refs
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null);
  const [canvasContainerNode, setCanvasContainerNode] =
    useState<HTMLDivElement | null>(null);
  const [canvasNode, setCanvasNode] = useState<HTMLCanvasElement | null>(null);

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

  // **STEP 2: History (Undo/Redo) State**
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const allowedTabs = config.allowedTabs || [
    "Crop",
    "Filter",
    "Adjust",
    "Markup",
  ];

  // **STEP 2: History Management Functions**

  /**
   * Saves the current canvas state to the history stack.
   * This clears any "redo" history.
   */
  const saveState = useCallback(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    // Serialize the canvas state including custom properties
    const currentState = JSON.stringify(canvas.toJSON());
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(currentState);

    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [history, historyIndex]);

  /**
   * Loads a given state onto the canvas.
   * @param state The serialized canvas state to load.
   */
  const loadCanvasState = useCallback((state: string) => {
    const canvas = fabricCanvasRef.current;
    if (!canvas || !state) return;

    canvas.loadFromJSON(state, () => {
      // After loading, ensure all objects are non-interactive again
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
      // Load the very first state from history
      const initialState = history[0];
      loadCanvasState(initialState);

      // Reset history to only contain the initial state
      setHistory([initialState]);
      setHistoryIndex(0);
    }
  }, [history, loadCanvasState]);

  // Canvas Initialization and Image Loading Effect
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

        // **STEP 2: Save initial state**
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
        fabricCanvasRef.current.dispose();
        fabricCanvasRef.current = null;
      }
      setHistory([]);
      setHistoryIndex(-1);
    };
  }, [isEditorOpen, imageSrc, canvasNode, canvasContainerNode]);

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

  useEffect(() => {
    if (isEditorOpen) {
      resetUiState();
    }
  }, [isEditorOpen]);

  // **STEP 2: Handlers for Undoable Actions**
  const handleRotate = (degrees: number) => {
    const canvas = fabricCanvasRef.current;
    const image = canvas?.getObjects()[0] as fabric.Image;
    if (!image) return;

    // FabricJS handles cumulative rotation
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
    const defaultRatio =
      typeof config.aspectRatio === "number" ? config.aspectRatio : null;
    setSelectedAspectRatioValue(defaultRatio);
    setIsCropViewActive(true);
  };
  const acceptCrop = () => setIsCropViewActive(false);
  const cancelCrop = () => setIsCropViewActive(false);

  // Handlers for dialog visibility and confirmation
  const handleCloseAttempt = () => setIsEditorOpen(false);
  const handleOpenChange = (open: boolean) =>
    open ? setIsEditorOpen(true) : handleCloseAttempt();

  const isAspectRatioLocked = typeof config.aspectRatio === "number";

  // --- RENDER METHODS FOR UI PANELS ---

  const MainControlPanel = () => (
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
              {/* NOTE: Reset button in global controls now handles this */}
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
                onClick={() => setActiveFilterName(f.name)}
                className={`relative overflow-hidden rounded-lg border-2 transition-colors ${activeFilterName === f.name ? "border-primary" : "hover:border-muted border-transparent"}`}
              >
                <img
                  src={imageSrc}
                  alt={f.name}
                  className="h-full w-full object-cover"
                  style={{ filter: f.css }}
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
                  value={[adjustmentValues[item]]}
                  onValueChange={([val]) =>
                    setAdjustmentValues((p) => ({ ...p, [item]: val }))
                  }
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
              <div className="space-y-2">
                <label className="block text-sm font-medium">Font Size</label>
                <Slider
                  value={[fontSize]}
                  onValueChange={([val]) => setFontSize(val)}
                  min={12}
                  max={128}
                  step={1}
                />
                <Button variant="outline" className="w-full">
                  Add Text Box
                </Button>
              </div>
            )}
          </>
        )}
      </div>
      <div className="mt-auto border-t p-4">
        <Button
          onClick={() => onSave(imageSrc)}
          className="w-full rounded-lg py-3 font-bold"
        >
          Apply
        </Button>
      </div>
    </div>
  );

  const CropControlPanel = () => (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-6 overflow-y-auto p-6">
        <div>
          <label className="mb-3 block text-sm font-medium">Aspect Ratio</label>
          <div className="flex flex-wrap gap-2">
            {ASPECT_RATIOS.map((r) =>
              isAspectRatioLocked && r.value !== config.aspectRatio ? null : (
                <Button
                  key={r.label}
                  onClick={() => setSelectedAspectRatioValue(r.value)}
                  variant={
                    selectedAspectRatioValue === r.value ? "default" : "outline"
                  }
                  size="sm"
                  className="rounded-full px-4"
                  disabled={isAspectRatioLocked}
                >
                  {r.label}
                </Button>
              ),
            )}
          </div>
        </div>
        <div>
          <label className="mb-3 block text-sm font-medium">Zoom</label>
          <Slider
            value={[zoomValue]}
            onValueChange={([val]) => setZoomValue(val)}
            min={0.1}
            max={5}
            step={0.01}
          />
        </div>
      </div>
      <div className="mt-auto flex justify-end gap-2 border-t p-4">
        {/* The accept button is now in the main header */}
      </div>
    </div>
  );

  return (
    <Dialog open={isEditorOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="bg-card flex h-[98vh] max-w-6xl min-w-[95vw] flex-col gap-0 overflow-hidden p-0 md:h-[90vh] lg:min-w-[75vw] lg:flex-row">
        <div
          ref={canvasContainerCallbackRef}
          className="bg-muted relative h-full w-full flex-1"
        >
          <div className="text-card absolute top-4 left-4 z-20 flex gap-2 rounded-full bg-black/20 p-1">
            {/* **STEP 2: Wire up global controls** */}
            <Button
              variant="ghost"
              size="icon"
              onClick={handleReset}
              disabled={historyIndex <= 0}
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleUndo}
              disabled={historyIndex <= 0}
            >
              <Undo className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleRedo}
              disabled={historyIndex >= history.length - 1}
            >
              <Redo className="h-4 w-4" />
            </Button>
          </div>
          <canvas ref={canvasCallbackRef} />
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
              <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Discard
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DialogContent>
    </Dialog>
  );
}
