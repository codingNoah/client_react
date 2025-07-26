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
  Crop,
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

// --- CUSTOM TYPESCRIPT INTERFACES ---
interface CustomFabricCanvas extends fabric.Canvas {
  isDragging: boolean;
  lastPosX: number;
  lastPosY: number;
}
interface ImageTransforms {
  brightness: number;
  contrast: number;
  saturation: number;
  vignette: number;
  grayscale: number; // 0-1
  sepia: number; // 0-1
  filterName: string;
}

// --- COMMAND PATTERN IMPLEMENTATION ---
interface Command {
  execute: () => void;
  undo: () => void;
}

class ModifyObjectCommand implements Command {
  private object: fabric.Object;
  private originalState: any;
  private modifiedState: any;
  constructor(object: fabric.Object, initialState: any) {
    this.object = object;
    this.originalState = { ...initialState };
    this.modifiedState = object.toJSON();
  }
  execute = () => {
    this.object.set(this.modifiedState).setCoords();
    this.object.canvas?.renderAll();
  };
  undo = () => {
    this.object.set(this.originalState).setCoords();
    this.object.canvas?.renderAll();
  };
}

class AddObjectCommand implements Command {
  private canvas: fabric.Canvas;
  private object: fabric.Object;
  constructor(canvas: fabric.Canvas, object: fabric.Object) {
    this.canvas = canvas;
    this.object = object;
  }
  execute = () => {
    this.canvas.add(this.object);
    this.canvas.renderAll();
  };
  undo = () => {
    this.canvas.remove(this.object);
    this.canvas.renderAll();
  };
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

class ResetCommand implements Command {
  private oldTransforms: ImageTransforms;
  private image: fabric.Image | null;
  private cropRect: fabric.Rect | null;
  private resetFunc: () => void;
  private setT: React.Dispatch<React.SetStateAction<ImageTransforms>>;
  private oldImageState?: object;
  private oldCropRectState?: object;
  constructor(
    t: ImageTransforms,
    i: fabric.Image | null,
    c: fabric.Rect | null,
    r: () => void,
    s: React.Dispatch<React.SetStateAction<ImageTransforms>>,
  ) {
    this.oldTransforms = t;
    this.image = i;
    this.cropRect = c;
    this.resetFunc = r;
    this.setT = s;
    if (this.image) this.oldImageState = this.image.toJSON();
    if (this.cropRect) this.oldCropRectState = this.cropRect.toJSON();
  }
  execute = () => this.resetFunc();
  undo = () => {
    this.setT(this.oldTransforms);
    if (this.oldImageState && this.image)
      this.image.set(this.oldImageState as any).setCoords();
    if (this.oldCropRectState && this.cropRect)
      this.cropRect.set(this.oldCropRectState as any).setCoords();
    this.image?.canvas?.renderAll();
  };
}

// --- PROPS AND CONSTANTS ---
interface GlobalImageEditorProps {
  children: React.ReactNode;
  imageSrc: string;
  onSave: (imageData: string) => void;
  config?: { aspectRatio?: number | "free" | null; allowedTabs?: string[] };
}
const ASPECT_RATIOS = [
  { label: "Original", value: null },
  { label: "Square", value: 1 },
  { label: "4:3", value: 4 / 3 },
  { label: "3:4", value: 3 / 4 },
  { label: "16:9", value: 16 / 9 },
  { label: "9:16", value: 9 / 16 },
];

// Refactored FILTERS to use Fabric-compatible settings
const FILTERS = [
  {
    name: "Original",
    settings: {
      grayscale: 0,
      sepia: 0,
      brightness: 100,
      contrast: 100,
      saturation: 100,
    },
    css: "none",
  },
  {
    name: "Studio",
    settings: {
      sepia: 0.3,
      contrast: 110,
      brightness: 110,
      saturation: 100,
      grayscale: 0,
    },
    css: "sepia(0.3) contrast(1.1) brightness(1.1)",
  },
  {
    name: "Spotlight",
    settings: {
      contrast: 120,
      brightness: 110,
      saturation: 130,
      sepia: 0,
      grayscale: 0,
    },
    css: "contrast(1.2) brightness(1.1) saturate(1.3)",
  },
  {
    name: "Prime",
    settings: {
      sepia: 0.2,
      contrast: 130,
      brightness: 90,
      saturation: 100,
      grayscale: 0,
    },
    css: "sepia(0.2) contrast(1.3) brightness(0.9)",
  },
  {
    name: "Classic",
    settings: {
      grayscale: 0.2,
      contrast: 110,
      sepia: 0.1,
      brightness: 100,
      saturation: 100,
    },
    css: "grayscale(0.2) contrast(1.1) sepia(0.1)",
  },
  {
    name: "Edge",
    settings: {
      contrast: 140,
      brightness: 90,
      saturation: 80,
      sepia: 0,
      grayscale: 0,
    },
    css: "contrast(1.4) brightness(0.9) saturate(0.8)",
  },
  {
    name: "Luminate",
    settings: {
      brightness: 130,
      contrast: 90,
      saturation: 120,
      sepia: 0,
      grayscale: 0,
    },
    css: "brightness(1.3) contrast(0.9) saturate(1.2)",
  },
];

const DEFAULT_TRANSFORMS: ImageTransforms = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  vignette: 0,
  grayscale: 0,
  sepia: 0,
  filterName: "Original",
};

// --- THE MAIN COMPONENT ---
export default function GlobalImageEditor({
  children,
  imageSrc,
  onSave,
  config = {},
}: GlobalImageEditorProps) {
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("Crop");
  const [selectedAspectRatio, setSelectedAspectRatio] = useState<number | null>(
    null,
  );
  const [transforms, setTransforms] =
    useState<ImageTransforms>(DEFAULT_TRANSFORMS);
  const [liveTransforms, setLiveTransforms] =
    useState<ImageTransforms>(DEFAULT_TRANSFORMS);
  const [undoStack, setUndoStack] = useState<Command[]>([]);
  const [redoStack, setRedoStack] = useState<Command[]>([]);
  const actionStateRef = useRef<any>(null);
  const [markupTool, setMarkupTool] = useState<"pen" | "text">("pen");
  const [brushColor, setBrushColor] = useState("#ff0000");
  const [brushWidth, setBrushWidth] = useState(5);
  const [fontSize, setFontSize] = useState(48);
  const [currentZoom, setCurrentZoom] = useState(1);
  const [isCropModeActive, setIsCropModeActive] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const editorContainerRef = useRef<HTMLDivElement>(null);
  const fabricCanvasRef = useRef<CustomFabricCanvas | null>(null);
  const imageRef = useRef<fabric.Image | null>(null);
  const cropRectRef = useRef<fabric.Rect | null>(null);
  const overlayRectRef = useRef<fabric.Rect | null>(null);
  const allowedTabs = config.allowedTabs || [
    "Crop",
    "Filter",
    "Adjust",
    "Markup",
  ];

  const executeCommand = useCallback((command: Command) => {
    command.execute();
    setUndoStack((prev) => [...prev, command]);
    setRedoStack([]);
  }, []);
  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const cmd = undoStack[undoStack.length - 1];
    cmd.undo();
    setUndoStack((p) => p.slice(0, -1));
    setRedoStack((p) => [...p, cmd]);
  };
  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const cmd = redoStack[redoStack.length - 1];
    cmd.execute();
    setRedoStack((p) => p.slice(0, -1));
    setUndoStack((p) => [...p, cmd]);
  };

  const cleanupAndResetAllState = () => {
    // Dispose the canvas to prevent memory leaks
    fabricCanvasRef.current?.dispose();

    // Nullify all refs to ensure a clean slate for next open
    fabricCanvasRef.current = null;
    imageRef.current = null;
    cropRectRef.current = null;
    overlayRectRef.current = null;

    // Reset all React state to default
    setTransforms(DEFAULT_TRANSFORMS);
    setLiveTransforms(DEFAULT_TRANSFORMS);
    setUndoStack([]);
    setRedoStack([]);
    setActiveTab("Crop");
    setIsCropModeActive(false);
    setCurrentZoom(1);
  };

  const resetState = useCallback(() => {
    setTransforms(DEFAULT_TRANSFORMS);
    const canvas = fabricCanvasRef.current;
    if (canvas) {
      canvas.getObjects().forEach((obj) => {
        if (
          obj !== imageRef.current &&
          obj !== cropRectRef.current &&
          obj !== overlayRectRef.current
        )
          canvas.remove(obj);
      });
    }
    const image = imageRef.current as any;
    if (image?.initialState) image.set(image.initialState).setCoords();
    const cropRect = cropRectRef.current as any;
    if (cropRect?.initialState) cropRect.set(cropRect.initialState).setCoords();
    const overlay = overlayRectRef.current as any;
    if (overlay?.initialState) overlay.set(overlay.initialState);
    canvas?.centerObject(imageRef.current!);
    canvas?.setZoom(1);
    setCurrentZoom(1);
    setIsCropModeActive(false);
    canvas?.renderAll();
    setUndoStack([]);
    setRedoStack([]);
  }, []);

  useEffect(() => {
    if (!isEditorOpen) {
      fabricCanvasRef.current?.dispose();
      fabricCanvasRef.current = null;
      return;
    }
    const timer = setTimeout(() => {
      if (!editorContainerRef.current || !canvasRef.current) return;
      const container = editorContainerRef.current;
      const { width, height } = container.getBoundingClientRect();
      if (width === 0 || height === 0) return;

      fabricCanvasRef.current?.dispose();
      const canvas = new fabric.Canvas(canvasRef.current, {
        backgroundColor: "#222",
      }) as CustomFabricCanvas;
      fabricCanvasRef.current = canvas;
      canvas.setDimensions({ width, height });

      fabric.Image.fromURL(
        imageSrc,
        (img) => {
          const scale = Math.min(
            width / (img.width || 1),
            height / (img.height || 1),
          );
          const imgInitialState = {
            scaleX: scale,
            scaleY: scale,
            left: width / 2,
            top: height / 2,
            originX: "center",
            originY: "center",
            selectable: false,
            hasControls: false,
            evented: false,
          };
          img.set(imgInitialState);
          (img as any).initialState = imgInitialState;
          imageRef.current = img;
          canvas.add(img);

          const cropRectInitialState = {
            width: img.getScaledWidth(),
            height: img.getScaledHeight(),
            left: width / 2,
            top: height / 2,
            originX: "center",
            originY: "center",
            fill: "transparent",
            stroke: "white",
            strokeWidth: 2,
            strokeDashArray: [7, 7],
            selectable: false,
            hasControls: false,
            evented: false,
          };
          const cropRect = new fabric.Rect(cropRectInitialState);
          (cropRect as any).initialState = cropRectInitialState;
          cropRectRef.current = cropRect;

          const overlayInitialState = {
            left: 0,
            top: 0,
            width,
            height,
            fill: "rgba(0,0,0,0.6)",
            selectable: false,
            evented: false,
          };
          const overlay = new fabric.Rect(overlayInitialState);
          (overlay as any).initialState = overlayInitialState;
          overlay.clipPath = new fabric.Rect({
            ...cropRectInitialState,
            inverted: true,
            absolutePositioned: false,
          });
          overlayRectRef.current = overlay;
          canvas.add(overlay, cropRect);

          setUndoStack([]);
          setRedoStack([]);
          setTransforms(DEFAULT_TRANSFORMS);
          setLiveTransforms(DEFAULT_TRANSFORMS);
          canvas.renderAll();
        },
        { crossOrigin: "anonymous" },
      );
    }, 100);
    return () => clearTimeout(timer);
  }, [isEditorOpen, imageSrc]);

  useEffect(() => {
    setLiveTransforms(transforms);
  }, [transforms]);

  // useEffect for live filter previews
  // useEffect for live filter previews
  useEffect(() => {
    const image = imageRef.current;
    // FIX: Add a guard clause to prevent this effect from running before the image is initialized.
    if (!image || !isEditorOpen) return;

    image.filters = [];

    if (liveTransforms.brightness !== 100)
      image.filters.push(
        new fabric.Image.filters.Brightness({
          brightness: (liveTransforms.brightness - 100) / 100,
        }),
      );
    if (liveTransforms.contrast !== 100)
      image.filters.push(
        new fabric.Image.filters.Contrast({
          contrast: (liveTransforms.contrast - 100) / 100,
        }),
      );
    if (liveTransforms.saturation !== 100)
      image.filters.push(
        new fabric.Image.filters.Saturation({
          saturation: (liveTransforms.saturation - 100) / 100,
        }),
      );
    if (liveTransforms.grayscale > 0)
      image.filters.push(
        new fabric.Image.filters.Grayscale({ mode: "average" }),
      );
    if (liveTransforms.sepia > 0)
      image.filters.push(new fabric.Image.filters.Sepia());

    image.applyFilters();
    fabricCanvasRef.current?.requestRenderAll();
  }, [liveTransforms, isEditorOpen]);
  useEffect(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const cropRect = cropRectRef.current;
    const overlay = overlayRectRef.current;
    const isCropTab = activeTab === "Crop";
    const isMarkupTab = activeTab === "Markup";

    if (cropRect && overlay) {
      overlay.visible = isCropTab;
      const cropRectIsInteractive = isCropTab && isCropModeActive;
      cropRect.set({
        selectable: cropRectIsInteractive,
        evented: cropRectIsInteractive,
        hasControls: cropRectIsInteractive,
        stroke: cropRectIsInteractive ? "white" : "rgba(255, 255, 255, 0)",
      });
      if (cropRectIsInteractive) canvas.setActiveObject(cropRect);
      else if (canvas.getActiveObject() === cropRect)
        canvas.discardActiveObject();
    }
    if (activeTab !== "Crop" && isCropModeActive) setIsCropModeActive(false);

    canvas.isDrawingMode = isMarkupTab && markupTool === "pen";

    // This loop is still needed to make objects non-selectable during pen drawing
    canvas.forEachObject((obj) => {
      obj.selectable =
        obj !== imageRef.current &&
        obj !== cropRectRef.current &&
        obj !== overlayRectRef.current &&
        !canvas.isDrawingMode;
    });

    if (canvas.isDrawingMode) {
      canvas.freeDrawingBrush.color = brushColor;
      canvas.freeDrawingBrush.width = brushWidth;
    }

    // --- FIX FOR TEXT EDITING ---
    // These listeners will manage the canvas selection state automatically.
    const onTextEditingEntered = () => {
      canvas.selection = false; // Disable canvas selection when typing in a text box
    };
    const onTextEditingExited = () => {
      canvas.selection = true; // Re-enable canvas selection when done typing
    };
    // --- END FIX ---

    const recordInitialState = (opt: fabric.IEvent) => {
      if (opt.target) actionStateRef.current = opt.target.toJSON();
    };
    const handleModification = (opt: fabric.IEvent) => {
      if (opt.target === cropRect && overlay?.clipPath) {
        const clippath = overlay.clipPath as fabric.Rect;
        clippath.set({
          left: cropRect.left,
          top: cropRect.top,
          width: cropRect.width,
          height: cropRect.height,
          scaleX: cropRect.scaleX,
          scaleY: cropRect.scaleY,
          angle: cropRect.angle,
        });
      }
      if (opt.target && actionStateRef.current)
        executeCommand(
          new ModifyObjectCommand(opt.target, actionStateRef.current),
        );
    };
    const handlePathCreated = (e: fabric.IEvent) => {
      const p = (e as any).path;
      if (p) executeCommand(new AddObjectCommand(canvas, p));
    };
    const handlePanStart = (opt: fabric.IEvent<MouseEvent>) => {
      if (opt.e.altKey && !isMarkupTab) {
        canvas.isDragging = true;
        canvas.selection = false;
        canvas.lastPosX = opt.e.clientX;
        canvas.lastPosY = opt.e.clientY;
      }
    };
    const handlePanMove = (opt: fabric.IEvent<MouseEvent>) => {
      if (canvas.isDragging) {
        const vpt = canvas.viewportTransform!;
        vpt[4] += opt.e.clientX - canvas.lastPosX;
        vpt[5] += opt.e.clientY - canvas.lastPosY;
        canvas.requestRenderAll();
        canvas.lastPosX = opt.e.clientX;
        canvas.lastPosY = opt.e.clientY;
      }
    };
    const handlePanEnd = () => {
      if (canvas.isDragging) {
        canvas.isDragging = false;
        canvas.selection = true;
      }
    };

    // Add all event listeners
    canvas.on("text:editing:entered", onTextEditingEntered);
    canvas.on("text:editing:exited", onTextEditingExited);
    canvas.on("mouse:down", recordInitialState);
    canvas.on("object:modified", handleModification);
    canvas.on("path:created", handlePathCreated);
    canvas.on("mouse:down", handlePanStart);
    canvas.on("mouse:move", handlePanMove);
    canvas.on("mouse:up", handlePanEnd);

    // Cleanup function
    return () => {
      if (canvas) {
        canvas.off(); // This will remove all listeners for the canvas instance
      }
    };
  }, [
    activeTab,
    markupTool,
    brushColor,
    brushWidth,
    executeCommand,
    isCropModeActive,
  ]);

  // New helper functions for crop mode, inspired by the demo
  const enterCropMode = () => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    // Create the overlay that covers everything
    const overlay = new fabric.Rect({
      left: 0,
      top: 0,
      width: canvas.width,
      height: canvas.height,
      fill: "rgba(0,0,0,0.7)",
      selectable: false,
      evented: false,
    });
    overlayRectRef.current = overlay;

    // Create the crop rectangle (the "hole")
    const cropRect = new fabric.Rect({
      left: canvas.width! / 2,
      top: canvas.height! / 2,
      width: canvas.width! * 0.8,
      height: canvas.height! * 0.8,
      originX: "center",
      originY: "center",
      fill: "transparent",
      stroke: "white",
      strokeWidth: 2,
      cornerColor: "white",
      cornerSize: 10,
      transparentCorners: false,
      inverted: true, // This creates the "hole"
    });
    cropRectRef.current = cropRect;

    // Use the crop rect as the clip path for the overlay
    overlay.clipPath = cropRect;

    canvas.add(overlay, cropRect);
    canvas.setActiveObject(cropRect);
    setIsCropModeActive(true);
  };

  const exitCropMode = () => {
    const canvas = fabricCanvasRef.current;
    if (cropRectRef.current) canvas?.remove(cropRectRef.current);
    if (overlayRectRef.current) canvas?.remove(overlayRectRef.current);
    cropRectRef.current = null;
    overlayRectRef.current = null;
    setIsCropModeActive(false);
  };

  useEffect(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const isMarkupTab = activeTab === "Markup";

    // --- MODE MANAGEMENT ---
    // If we are not in the crop tab, ensure crop mode is exited
    if (activeTab !== "Crop" && isCropModeActive) {
      exitCropMode();
    }

    // Manage Markup Mode
    canvas.isDrawingMode = isMarkupTab && markupTool === "pen";

    if (canvas.isDrawingMode) {
      canvas.freeDrawingBrush.color = brushColor;
      canvas.freeDrawingBrush.width = brushWidth;
    }

    // --- EVENT LISTENERS ---
    const handlePathCreated = (e: fabric.IEvent) => {
      const p = (e as any).path;
      if (p) executeCommand(new AddObjectCommand(canvas, p));
    };

    canvas.on("path:created", handlePathCreated);

    return () => {
      if (canvas) {
        canvas.off("path:created", handlePathCreated);
      }
    };
  }, [
    activeTab,
    markupTool,
    brushColor,
    brushWidth,
    executeCommand,
    isCropModeActive,
  ]);

  const createAndExecuteModifyCommand = (
    action: (img: fabric.Image) => void,
  ) => {
    const image = imageRef.current;
    if (!image) return;

    // FIX: Specify which properties to serialize, EXCLUDING 'filters'.
    // This prevents the filter objects from being corrupted by the toJSON -> set cycle.
    const propertiesToSave = [
      "angle",
      "flipX",
      "flipY",
      "scaleX",
      "scaleY",
      "left",
      "top",
      "originX",
      "originY",
      "width",
      "height",
    ];
    const oldState = image.toJSON(propertiesToSave);

    action(image);
    executeCommand(new ModifyObjectCommand(image, oldState));
    image.canvas?.renderAll();
  };

  const handleRotate = (degrees: number) =>
    createAndExecuteModifyCommand((img) => img.rotate(img.angle! + degrees));
  const handleFlip = (axis: "X" | "Y") =>
    createAndExecuteModifyCommand((img) => img.toggle(`flip${axis}`));
  const handleZoom = (level: number) => {
    const c = fabricCanvasRef.current;
    if (c) {
      c.zoomToPoint(new fabric.Point(c.width! / 2, c.height! / 2), level);
      setCurrentZoom(level);
    }
  };
  const handleTransformSliderCommit = () =>
    executeCommand(
      new TransformCommand(transforms, liveTransforms, setTransforms),
    );
  const handleAddText = () => {
    const c = fabricCanvasRef.current;
    if (!c) return;
    const text = new fabric.IText("Type here", {
      left: c.width! / 2,
      top: c.height! / 2,
      fontFamily: "sans-serif",
      fontSize,
      fill: brushColor,
      originX: "center",
      originY: "center",
    });
    executeCommand(new AddObjectCommand(c, text));
    c.setActiveObject(text);
    text.enterEditing();
  };
  const handleApply = async () => {
    const canvas = fabricCanvasRef.current;
    const image = imageRef.current;
    const cropRect = cropRectRef.current;
    const overlay = overlayRectRef.current;
    if (!canvas || !image || !cropRect || !overlay) return;

    // Final filter application uses the committed 'transforms' state
    image.filters = [];
    if (transforms.brightness !== 100)
      image.filters.push(
        new fabric.Image.filters.Brightness({
          brightness: (transforms.brightness - 100) / 100,
        }),
      );
    if (transforms.contrast !== 100)
      image.filters.push(
        new fabric.Image.filters.Contrast({
          contrast: (transforms.contrast - 100) / 100,
        }),
      );
    if (transforms.saturation !== 100)
      image.filters.push(
        new fabric.Image.filters.Saturation({
          saturation: (transforms.saturation - 100) / 100,
        }),
      );
    if (transforms.grayscale > 0)
      image.filters.push(
        new fabric.Image.filters.Grayscale({ mode: "average" }),
      );
    if (transforms.sepia > 0)
      image.filters.push(new fabric.Image.filters.Sepia());
    image.applyFilters();

    let vignetteRect: fabric.Rect | null = null;
    if (transforms.vignette > 0) {
      vignetteRect = new fabric.Rect({
        width: cropRect.getScaledWidth(),
        height: cropRect.getScaledHeight(),
        left: cropRect.left,
        top: cropRect.top,
        originX: "center",
        originY: "center",
        fill: new fabric.Gradient({
          type: "radial",
          coords: {
            r1: cropRect.getScaledWidth() / 2,
            r2: cropRect.getScaledWidth() / 3,
            x1: cropRect.getScaledWidth() / 2,
            y1: cropRect.getScaledHeight() / 2,
            x2: cropRect.getScaledWidth() / 2,
            y2: cropRect.getScaledHeight() / 2,
          },
          colorStops: [
            { offset: 0, color: "rgba(0,0,0,0)" },
            { offset: 1, color: `rgba(0,0,0,${transforms.vignette / 100})` },
          ],
        }),
      });
      canvas.add(vignetteRect);
    }

    overlay.visible = false;
    cropRect.visible = false;
    const imageData = canvas.toDataURL({
      format: "jpeg",
      quality: 0.9,
      left: cropRect.left! - cropRect.getScaledWidth() / 2,
      top: cropRect.top! - cropRect.getScaledHeight() / 2,
      width: cropRect.getScaledWidth(),
      height: cropRect.getScaledHeight(),
    });
    onSave(imageData);

    overlay.visible = true;
    cropRect.visible = true;
    if (vignetteRect) canvas.remove(vignetteRect);
    canvas.renderAll();
    setIsEditorOpen(false);
  };

  const handleCloseAttempt = () => {
    if (undoStack.length > 0) {
      setIsConfirmOpen(true);
    } else {
      setIsEditorOpen(false);
      // No changes, but still perform a full cleanup
      cleanupAndResetAllState();
    }
  };
  const handleDiscardChanges = () => {
    setIsConfirmOpen(false);
    setIsEditorOpen(false);
    cleanupAndResetAllState();
  };
  const handleOpenChange = (open: boolean) => {
    if (open) {
      setIsEditorOpen(true);
    } else {
      // User is closing via 'x' or overlay click
      handleCloseAttempt();
    }
  };

  return (
    <Dialog open={isEditorOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="bg-card flex h-[98vh] max-w-6xl min-w-[95vw] flex-col gap-0 overflow-hidden p-0 md:h-[90vh] lg:min-w-[75vw] lg:flex-row">
        <div className="bg-muted relative flex-1" ref={editorContainerRef}>
          <div className="text-card absolute top-4 left-4 z-20 flex gap-2 rounded-full bg-black/20 p-1">
            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-black/30"
              onClick={() =>
                executeCommand(
                  new ResetCommand(
                    transforms,
                    imageRef.current,
                    cropRectRef.current,
                    resetState,
                    setTransforms,
                  ),
                )
              }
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
          <canvas ref={canvasRef} />
        </div>
        <div className="bg-card flex h-[55%] w-full flex-col lg:h-auto lg:w-96">
          <div className="flex items-center justify-between border-b p-1 md:p-4">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={handleCloseAttempt}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <span className="font-medium">Edit Image</span>
            </div>
          </div>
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
                  <Button
                    variant={isCropModeActive ? "secondary" : "ghost"}
                    size="icon"
                    onClick={() => setIsCropModeActive((prev) => !prev)}
                  >
                    <Crop className="h-5 w-5" />
                  </Button>
                </div>
                <div>
                  <label className="mb-3 block text-sm font-medium">
                    Aspect Ratio
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {ASPECT_RATIOS.map((r) => (
                      <Button
                        key={r.label}
                        variant="outline"
                        size="sm"
                        className="rounded-full px-4"
                        disabled
                      >
                        {r.label}
                      </Button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="mb-3 block text-sm font-medium">Zoom</label>
                  <Slider
                    value={[currentZoom]}
                    onValueChange={([val]) => handleZoom(val)}
                    min={0.1}
                    max={5}
                    step={0.01}
                  />
                </div>
                <p className="text-muted-foreground text-center text-xs">
                  Use handles to resize crop area. Hold 'Alt' and drag to pan
                  the image.
                </p>
              </>
            )}
            {activeTab === "Filter" && (
              <div className="grid grid-cols-3 gap-4">
                {FILTERS.map((f) => (
                  <button
                    key={f.name}
                    onClick={() => {
                      const newTransforms = {
                        ...DEFAULT_TRANSFORMS,
                        ...f.settings,
                        filterName: f.name,
                        vignette: transforms.vignette,
                      };
                      executeCommand(
                        new TransformCommand(
                          transforms,
                          newTransforms,
                          setTransforms,
                        ),
                      );
                    }}
                    className={`relative overflow-hidden rounded-lg border-2 transition-colors ${transforms.filterName === f.name ? "border-primary" : "hover:border-muted border-transparent"}`}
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
                      value={[liveTransforms[item]]}
                      onValueChange={([val]) =>
                        setLiveTransforms((p) => ({
                          ...p,
                          [item]: val,
                          filterName: "Custom",
                        }))
                      }
                      onPointerUp={() =>
                        executeCommand(
                          new TransformCommand(
                            transforms,
                            liveTransforms,
                            setTransforms,
                          ),
                        )
                      }
                      min={
                        item === "vignette" ? 0 : item === "saturation" ? 0 : 50
                      }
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
              disabled={undoStack.length === 0}
              className="w-full rounded-lg py-3 font-bold"
            >
              Apply
            </Button>
          </div>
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
              <AlertDialogAction
                onClick={handleDiscardChanges}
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
