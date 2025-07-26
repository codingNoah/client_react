"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Pen, Type, Crop, Upload, Download, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { fabric } from "fabric";

// Keep track of our crop-related objects outside the component's render cycle
let cropzone: fabric.Rect | null = null;
let overlay: fabric.Rect | null = null;

export default function FabricTest() {
  // --- STATE MANAGEMENT ---
  const [markupTool, setMarkupTool] = useState<"pen" | "text">("pen");
  const [brushColor, setBrushColor] = useState("#ff0000");
  const [brushWidth, setBrushWidth] = useState(5);
  const [fontSize, setFontSize] = useState(48);

  // State for image and cropping
  const [imageURL, setImageURL] = useState<string | null>(null);
  const [isCropping, setIsCropping] = useState(false);

  // --- REFS ---
  const fabricCanvasRef = useRef<HTMLCanvasElement>(null);
  const fabricInstanceRef = useRef<fabric.Canvas | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- CANVAS INITIALIZATION ---
  useEffect(() => {
    if (fabricCanvasRef.current) {
      const canvas = new fabric.Canvas(fabricCanvasRef.current, {
        backgroundColor: "#f0f0f0",
        width: 800,
        height: 600,
      });
      fabricInstanceRef.current = canvas;

      const handlePathCreated = () => canvas.renderAll();
      canvas.on("path:created", handlePathCreated);

      return () => {
        canvas.off("path:created", handlePathCreated);
        canvas.dispose();
      };
    }
  }, []);

  // --- EFFECT TO LOAD/RELOAD BACKGROUND IMAGE ---
  useEffect(() => {
    const canvas = fabricInstanceRef.current;
    if (!canvas || !imageURL) return;

    // We keep the old objects, but clear the background
    canvas.setBackgroundImage(null, canvas.renderAll.bind(canvas));

    fabric.Image.fromURL(imageURL, (img) => {
      // Scale image to fit the canvas dimensions
      const scale = Math.min(
        canvas.width! / img.width!,
        canvas.height! / img.height!,
      );
      img.set({
        scaleX: scale,
        scaleY: scale,
        originX: "center",
        originY: "center",
        left: canvas.width! / 2,
        top: canvas.height! / 2,
      });
      canvas.setBackgroundImage(img, canvas.renderAll.bind(canvas));
    });
  }, [imageURL]);

  // --- EFFECT TO MANAGE CANVAS INTERACTIVITY (DRAWING/CROPPING) ---
  useEffect(() => {
    const canvas = fabricInstanceRef.current;
    if (!canvas) return;

    // Drawing is only possible if an image is loaded and we are NOT cropping.
    canvas.isDrawingMode = !!imageURL && markupTool === "pen" && !isCropping;

    // Update brush properties
    if (canvas.freeDrawingBrush) {
      canvas.freeDrawingBrush.color = brushColor;
      canvas.freeDrawingBrush.width = brushWidth;
    }
  }, [markupTool, brushColor, brushWidth, isCropping, imageURL]);

  // --- HANDLERS ---

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Clear all existing markup when a new image is loaded
      fabricInstanceRef.current?.clear();
      setImageURL(URL.createObjectURL(file));
      setIsCropping(false);
    }
  };

  const handleAddText = useCallback(() => {
    const canvas = fabricInstanceRef.current;
    if (!canvas || isCropping) return;

    const text = new fabric.IText("Type here", {
      left: canvas.width! / 2,
      top: canvas.height! / 2,
      fontFamily: "sans-serif",
      fontSize: fontSize,
      fill: brushColor,
      originX: "center",
      originY: "center",
    });
    canvas.add(text);
    canvas.setActiveObject(text);
    text.enterEditing();
  }, [brushColor, fontSize, isCropping]);

  const enterCropMode = () => {
    const canvas = fabricInstanceRef.current;
    if (!canvas) return;

    setIsCropping(true);

    // Disable selection on all existing objects
    canvas.forEachObject((obj) => obj.set({ selectable: false }));

    // Create the semi-transparent overlay
    overlay = new fabric.Rect({
      left: 0,
      top: 0,
      width: canvas.width,
      height: canvas.height,
      fill: "rgba(0,0,0,0.7)",
      selectable: false,
      evented: false,
    });

    // Create the crop zone (the "hole" in the overlay)
    cropzone = new fabric.Rect({
      left: 100,
      top: 100,
      width: 400,
      height: 300,
      fill: "transparent",
      stroke: "white",
      strokeWidth: 2,
      strokeDashArray: [5, 5],
      cornerColor: "white",
      cornerSize: 10,
      transparentCorners: false,
      // This is the magic part for the overlay effect
      inverted: true,
    });

    // Set the cropzone as the clip path for the overlay
    overlay.clipPath = cropzone;

    canvas.add(overlay, cropzone);
    canvas.setActiveObject(cropzone);
  };

  const exitCropMode = (applyCrop: boolean) => {
    const canvas = fabricInstanceRef.current;
    if (!canvas || !cropzone) return;

    if (applyCrop) {
      const bgImage = canvas.backgroundImage as fabric.Image;
      if (!bgImage) return;

      // Create a new data URL from the cropped area
      const cropData = {
        left: cropzone.left! - bgImage.left!,
        top: cropzone.top! - bgImage.top!,
        width: cropzone.getScaledWidth(),
        height: cropzone.getScaledHeight(),
      };
      const newImageUrl = bgImage.toDataURL(cropData);

      // Reposition all markup objects relative to the new origin
      const cropLeft = cropzone.left!;
      const cropTop = cropzone.top!;
      canvas.forEachObject((obj) => {
        if (obj !== cropzone && obj !== overlay) {
          obj.set({
            left: obj.left! - cropLeft,
            top: obj.top! - cropTop,
          });
        }
      });

      // Update canvas dimensions and set new image
      canvas.setWidth(cropzone.getScaledWidth());
      canvas.setHeight(cropzone.getScaledHeight());
      setImageURL(newImageUrl); // This triggers useEffect to reload the background
    }

    // Cleanup: remove crop objects and re-enable selection
    canvas.remove(cropzone, overlay);
    cropzone = null;
    overlay = null;
    canvas.forEachObject((obj) => obj.set({ selectable: true }));

    setIsCropping(false);
  };

  const handleExport = () => {
    const canvas = fabricInstanceRef.current;
    if (!canvas) return;
    const dataURL = canvas.toDataURL({ format: "png", quality: 1.0 });
    const link = document.createElement("a");
    link.href = dataURL;
    link.download = "edited-image.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-gray-100 p-4">
      <h1 className="text-2xl font-bold">Fabric.js Image Editor</h1>

      {/* --- Main Controls --- */}
      <div className="flex w-full max-w-4xl items-center justify-between gap-4 rounded-lg border bg-white p-3 shadow-md">
        <div className="flex gap-2">
          <Button
            onClick={() => fileInputRef.current?.click()}
            variant="outline"
          >
            <Upload className="mr-2 h-4 w-4" /> Load Image
          </Button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageSelect}
            accept="image/*"
            className="hidden"
          />

          {imageURL && !isCropping && (
            <Button onClick={enterCropMode} variant="outline">
              <Crop className="mr-2 h-4 w-4" /> Crop
            </Button>
          )}

          {isCropping && (
            <>
              <Button onClick={() => exitCropMode(true)} variant="default">
                <Check className="mr-2 h-4 w-4" /> Apply Crop
              </Button>
              <Button onClick={() => exitCropMode(false)} variant="destructive">
                <X className="mr-2 h-4 w-4" /> Cancel
              </Button>
            </>
          )}
        </div>
        {imageURL && (
          <Button onClick={handleExport} variant="default">
            <Download className="mr-2 h-4 w-4" /> Export Image
          </Button>
        )}
      </div>

      {/* --- Markup Toolbar (only visible when not cropping) --- */}
      {imageURL && !isCropping && (
        <div className="flex w-full max-w-4xl items-center gap-4 rounded-lg border bg-white p-3 shadow-md">
          <div className="flex gap-2 border-r pr-4">
            <Button
              onClick={() => setMarkupTool("pen")}
              variant={markupTool === "pen" ? "secondary" : "ghost"}
              size="icon"
            >
              <Pen />
            </Button>
            <Button
              onClick={() => setMarkupTool("text")}
              variant={markupTool === "text" ? "secondary" : "ghost"}
              size="icon"
            >
              <Type />
            </Button>
          </div>

          <input
            type="color"
            value={brushColor}
            onChange={(e) => setBrushColor(e.target.value)}
            className="h-10 w-10 cursor-pointer rounded-md border p-1"
          />

          {markupTool === "pen" ? (
            <div className="flex-1 space-y-1">
              <label>Brush: {brushWidth}</label>
              <Slider
                value={[brushWidth]}
                onValueChange={([val]) => setBrushWidth(val)}
                min={1}
                max={50}
              />
            </div>
          ) : (
            <div className="flex flex-1 items-center gap-4">
              <div className="flex-1 space-y-1">
                <label>Font Size: {fontSize}</label>
                <Slider
                  value={[fontSize]}
                  onValueChange={([val]) => setFontSize(val)}
                  min={12}
                  max={128}
                />
              </div>
              <Button
                onClick={handleAddText}
                variant="outline"
                className="self-end"
              >
                Add Text
              </Button>
            </div>
          )}
        </div>
      )}

      {/* --- CANVAS --- */}
      <div className="overflow-hidden rounded-lg border-2 border-gray-400 shadow-lg">
        <canvas ref={fabricCanvasRef} />
      </div>
    </div>
  );
}
