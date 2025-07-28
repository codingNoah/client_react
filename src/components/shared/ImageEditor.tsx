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
  // State for managing the dialog visibility
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  // State for managing the UI interaction
  const [activeTab, setActiveTab] = useState("Crop");
  const [isCropViewActive, setIsCropViewActive] = useState(false);
  const [markupTool, setMarkupTool] = useState<"pen" | "text">("pen");

  // State for UI control values
  const [adjustmentValues, setAdjustmentValues] = useState<UiAdjustmentValues>(
    DEFAULT_ADJUSTMENT_VALUES,
  );
  // Find and update this line
  const [activeFilterName, setActiveFilterName] = useState("Original");
  const [brushColor, setBrushColor] = useState("#ff0000");
  const [brushWidth, setBrushWidth] = useState(5);
  const [fontSize, setFontSize] = useState(48);
  const [zoomValue, setZoomValue] = useState(1);
  const [selectedAspectRatioValue, setSelectedAspectRatioValue] = useState<
    number | null
  >(null);

  // Add these after your other state variables
  // Add this ref near your other component refs
  const filterTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const cropperRef = useRef<Cropper | null>(null);
  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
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
  // Add this useEffect to handle live filter/adjustment previews
  // Replace the old filter/adjustment useEffect with this debounced version
  useEffect(() => {
    // If a filter update is already scheduled, cancel it
    if (filterTimeoutRef.current) {
      clearTimeout(filterTimeoutRef.current);
    }

    // Schedule a new filter update after a short delay (e.g., 40ms)
    filterTimeoutRef.current = setTimeout(() => {
      const canvas = fabricCanvasRef.current;
      if (!canvas) return;
      const image = canvas?.getObjects()[0] as fabric.Image;
      if (!image) return;

      // Create the filters based on the latest adjustment values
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
        /* new fabric.Image.filters.Vignette({
          amount: adjustmentValues.vignette / 100,
          radius: 0.6,
        }), */
      ];

      // This expensive operation now runs only after the user stops dragging
      image.applyFilters();
      canvas.renderAll();
    }, 40); // 40ms is a good balance for responsiveness

    // Cleanup: clear the timeout if the component unmounts
    return () => {
      if (filterTimeoutRef.current) {
        clearTimeout(filterTimeoutRef.current);
      }
    };
  }, [adjustmentValues]); // This effect still watches for changes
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
  // Add this new useEffect to manage the Cropper.js lifecycle
  useEffect(() => {
    if (isCropViewActive && imageRef.current && cropImageSrc) {
      const cropper = new Cropper(imageRef.current, {
        aspectRatio: selectedAspectRatioValue || NaN, // Use NaN for free ratio
        viewMode: 1, // Restrict crop box to be within the canvas
        dragMode: "move",
        autoCropArea: 0.8,
        responsive: true,
        center: true,
        guides: true,
        highlight: true,
        background: true,
        ready() {
          // Make the image visible after Cropper.js has initialized
          if (imageRef.current) imageRef.current.style.opacity = "1";
        },
      });
      cropperRef.current = cropper;
    }

    // Cleanup function
    return () => {
      if (cropperRef.current) {
        cropperRef.current.destroy();
        cropperRef.current = null;
      }
    };
  }, [isCropViewActive, cropImageSrc]); // Re-run only when entering crop mode
  // Handlers for the dedicated crop view
  // Replace the old crop view handlers with these new ones.

  /**
   * Enters the dedicated crop view using Cropper.js.
   * This version exports ONLY the image bounds, not the whole canvas.
   */
  const enterCropView = () => {
    const canvas = fabricCanvasRef.current;
    // Get the main image object from the canvas
    const image = canvas?.getObjects()[0] as fabric.Image;

    if (!canvas || !image) return;

    // --- START OF THE FIX ---
    // Get the precise bounding box of the image, including any rotation/scaling.
    // This gives us the exact coordinates and dimensions of the visible image.
    const imageBounds = image.getBoundingRect();

    // Generate a data URL of ONLY the image area.
    const dataURL = canvas.toDataURL({
      format: "png",
      quality: 1,
      // Provide the exact clipping box to toDataURL
      left: imageBounds.left,
      top: imageBounds.top,
      width: imageBounds.width,
      height: imageBounds.height,
    });
    // --- END OF THE FIX ---

    setCropImageSrc(dataURL);

    // Set the default aspect ratio for the cropper
    const defaultRatio = isAspectRatioLocked ? config.aspectRatio : null;
    setSelectedAspectRatioValue(defaultRatio);

    setIsCropViewActive(true); // This will trigger the useEffect to initialize Cropper.js
  };
  /**
   * Finalizes the crop, updates the Fabric.js canvas, and saves to history.
   * This version correctly centers the new cropped image.
   */
  const acceptCrop = () => {
    if (!cropperRef.current) return;

    // Get the cropped image data from Cropper.js
    const croppedCanvas = cropperRef.current.getCroppedCanvas();
    if (!croppedCanvas) return;
    const croppedImageData = croppedCanvas.toDataURL("image/png");

    // Cleanup Cropper.js instance first
    cropperRef.current.destroy();
    cropperRef.current = null;

    setIsCropViewActive(false);

    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    // Load the new cropped image into Fabric.js
    fabric.Image.fromURL(croppedImageData, (newImg) => {
      // 1. Clear the old content from the canvas completely
      canvas.clear();

      // 2. Calculate the correct scale to make the new image fit the view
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

      // 3. Use the robust canvas.centerObject() method to position it
      canvas.centerObject(newImg);

      // 4. Add the perfectly centered image
      canvas.add(newImg);
      canvas.renderAll();

      // 5. Save this new state to our history stack
      saveState();
    });
  };
  /**
   * Cancels the crop view and returns to the main editor without changes.
   */
  const cancelCrop = () => {
    if (cropperRef.current) {
      cropperRef.current.destroy();
      cropperRef.current = null;
    }
    setIsCropViewActive(false);
    setCropImageSrc(null);
  };
  // Handlers for dialog visibility and confirmation
  /**
   * Exports the final image from the canvas and closes the editor.
   */
  const handleApply = () => {
    const canvas = fabricCanvasRef.current;
    const image = canvas?.getObjects()[0] as fabric.Image;

    if (!canvas || !image) return;

    // Use the image bounds to export only the final image without extra whitespace
    const imageBounds = image.getBoundingRect();
    const imageDataUrl = canvas.toDataURL({
      format: "jpeg", // Use JPEG for better photo compression
      quality: 0.9, // High quality
      left: imageBounds.left,
      top: imageBounds.top,
      width: imageBounds.width,
      height: imageBounds.height,
    });

    // Pass the final image data to the parent component
    onSave(imageDataUrl);

    // Close the editor
    setIsEditorOpen(false);
  };

  /**
   * Checks for unsaved changes before closing the editor.
   * If changes exist, it opens the confirmation dialog.
   */
  const handleCloseAttempt = () => {
    // If the history index is greater than 0, it means changes have been made.
    if (historyIndex > 0) {
      setIsConfirmOpen(true);
    } else {
      // No changes, so close the editor directly.
      setIsEditorOpen(false);
    }
  };

  /**
   * Handles the final discard confirmation from the alert dialog.
   */
  const handleDiscardConfirm = () => {
    setIsConfirmOpen(false); // Close the alert dialog
    setIsEditorOpen(false); // Close the main editor dialog
  };
  const handleOpenChange = (open: boolean) => {
    // When the dialog's open state changes (e.g., clicking outside),
    // use our custom handler.
    if (!open) {
      handleCloseAttempt();
    } else {
      setIsEditorOpen(true);
    }
  };

  const isAspectRatioLocked = typeof config.aspectRatio === "number";

  // --- RENDER METHODS FOR UI PANELS ---

  const MainControlPanel = () => {
    const handleFilterClick = (filter: (typeof FILTERS)[0]) => {
      setActiveFilterName(filter.name);
      setAdjustmentValues(filter.values);
      // This is a single, complete action, so save to history immediately
      // We use a timeout to allow the state to update and the canvas to re-render first
      setTimeout(() => saveState(), 50);
    };

    const handleSliderChange = (
      key: keyof UiAdjustmentValues,
      value: number,
    ) => {
      setAdjustmentValues((prev) => ({ ...prev, [key]: value }));
      // As soon as a slider is moved, it's a custom filter
      setActiveFilterName("Custom");
    };

    const handleSliderCommit = () => {
      // A slider change is complete, save this state to history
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
            // ... (Crop tab content remains the same)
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
                    // The thumbnail preview still uses CSS filters for performance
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
                    value={[adjustmentValues[item]]}
                    onValueChange={([val]) => handleSliderChange(item, val)}
                    onValueCommit={handleSliderCommit} // Save to history on release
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
            // ... (Markup tab content remains the same for now)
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
      <DialogContent className="bg-card flex h-[98vh] max-w-6xl min-w-[95vw] flex-col gap-0 overflow-hidden p-0 md:h-[90vh] lg:min-w-[75vw] lg:flex-row">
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
