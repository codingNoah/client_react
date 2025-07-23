"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Pen, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import * as fabric from "fabric";

/**
 * This is a standalone test component to verify Fabric.js functionality in isolation.
 * It renders a simple canvas and the markup controls without any of the complexity
 * of the image cropper or dialogs.
 */
export default function FabricTest() {
  // Markup State
  const [markupTool, setMarkupTool] = useState<"pen" | "text">("pen");
  const [brushColor, setBrushColor] = useState("#ff0000");
  const [brushWidth, setBrushWidth] = useState(5);
  const [fontSize, setFontSize] = useState(48);

  // Refs
  const fabricCanvasRef = useRef<HTMLCanvasElement>(null);
  const fabricInstanceRef = useRef<fabric.Canvas | null>(null);

  // Effect to initialize and clean up the Fabric canvas
  useEffect(() => {
    if (fabricCanvasRef.current) {
      const canvas = new fabric.Canvas(fabricCanvasRef.current, {
        backgroundColor: "#ffffff",
        isDrawingMode: true,
      });
      fabricInstanceRef.current = canvas;

      // --- THE FIX IS HERE ---
      // This listener forces the canvas to re-render after a drawing path is created.
      // Without this, the path exists in memory but isn't painted on the screen.
      const handlePathCreated = () => {
        // In the full component, you would also setHasChanges(true) here.
        canvas.renderAll();
      };

      canvas.on("path:created", handlePathCreated);
      // --- END FIX ---

      // Cleanup on component unmount
      return () => {
        canvas.off("path:created", handlePathCreated); // Clean up the listener
        canvas.dispose();
        fabricInstanceRef.current = null;
      };
    }
  }, []); // Empty dependency array ensures this runs only once on mount

  // Effect to update Fabric.js tool settings when state changes
  useEffect(() => {
    const canvas = fabricInstanceRef.current;
    if (!canvas) return;

    // Set the drawing mode first
    canvas.isDrawingMode = markupTool === "pen";

    // THEN, if in drawing mode, safely access and configure the brush
    if (canvas.isDrawingMode && canvas.freeDrawingBrush) {
      canvas.freeDrawingBrush.color = brushColor;
      canvas.freeDrawingBrush.width = brushWidth;
    }
  }, [markupTool, brushColor, brushWidth]);

  // Handler to add a new text box to the canvas
  const handleAddText = useCallback(() => {
    const canvas = fabricInstanceRef.current;
    if (!canvas) return;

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
    canvas.setActiveObject(text); // Make it active so the user can type immediately
    canvas.renderAll();
  }, [brushColor, fontSize]);

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-gray-100 p-4">
      <h1 className="mb-4 text-2xl font-bold">Fabric.js Markup Test</h1>

      {/* --- CONTROLS PANEL --- */}
      <div className="mb-4 flex w-full max-w-xl items-center gap-4 rounded-lg border bg-white p-4 shadow-md">
        <div className="flex gap-2">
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

        <div className="flex items-center gap-2">
          <label htmlFor="brush-color">Color:</label>
          <input
            id="brush-color"
            type="color"
            value={brushColor}
            onChange={(e) => setBrushColor(e.target.value)}
            className="border-muted h-10 w-10 cursor-pointer rounded-md border p-1"
          />
        </div>

        {markupTool === "pen" ? (
          <div className="flex-1 space-y-2">
            <label className="block text-sm font-medium">
              Brush Thickness: {brushWidth}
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
          <div className="flex-1 space-y-2">
            <label className="block text-sm font-medium">
              Font Size: {fontSize}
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
      </div>

      {/* --- CANVAS --- */}
      <canvas
        ref={fabricCanvasRef}
        width={800}
        height={600}
        className="rounded-lg border-2 border-gray-400 shadow-lg"
      />
    </div>
  );
}
