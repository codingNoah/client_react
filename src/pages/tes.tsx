"use client";

import type React from "react";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Upload, Edit } from "lucide-react";
import GlobalImageEditor from "@/components/shared/ImageEditor";

export default function DemoPage() {
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [currentImage, setCurrentImage] = useState<string>(
    "/placeholder.svg?height=400&width=400",
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setCurrentImage(result);
        setEditedImage(null); // Reset edited image when new image is uploaded
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (imageData: string) => {
    setEditedImage(imageData);
    console.log("Image saved:", imageData.substring(0, 50) + "...");
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-8 text-3xl font-bold">Global Image Editor Demo</h1>

        {/* Image Upload Section */}
        <div className="mb-8 rounded-lg bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold">Upload New Image</h2>
          <div className="flex items-center gap-4">
            <Button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2"
            >
              <Upload className="h-4 w-4" />
              Upload Image
            </Button>
            <span className="text-sm text-gray-600">
              Supports JPG, PNG, GIF up to 10MB
            </span>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
        </div>

        <div className="mb-8 grid grid-cols-1 gap-8 md:grid-cols-2">
          {/* Current Image */}
          <div className="rounded-lg bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-semibold">Current Image</h2>
            <img
              src={currentImage || "/placeholder.svg"}
              alt="Current"
              className="mb-4 h-64 w-full rounded-lg object-cover"
            />
            <GlobalImageEditor
              imageSrc={currentImage}
              onSave={handleSave}
              config={{ aspectRatio: "free" }}
            >
              <Button className="w-full">
                <Edit className="mr-2 h-4 w-4" />
                Edit Image (Free Aspect)
              </Button>
            </GlobalImageEditor>
          </div>

          {/* Edited Image */}
          <div className="rounded-lg bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-semibold">Edited Image</h2>
            {editedImage ? (
              <img
                src={editedImage || "/placeholder.svg"}
                alt="Edited"
                className="mb-4 h-64 w-full rounded-lg object-cover"
              />
            ) : (
              <div className="mb-4 flex h-64 w-full items-center justify-center rounded-lg bg-gray-100">
                <span className="text-gray-500">No edited image yet</span>
              </div>
            )}
            <Button
              variant="outline"
              className="w-full bg-transparent"
              disabled={!editedImage}
              onClick={() => {
                if (editedImage) {
                  const link = document.createElement("a");
                  link.download = "edited-image.jpg";
                  link.href = editedImage;
                  link.click();
                }
              }}
            >
              Download
            </Button>
          </div>
        </div>

        {/* Configuration Examples */}
        <div className="mb-8 rounded-lg bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold">Configuration Examples</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <GlobalImageEditor
              imageSrc={currentImage}
              onSave={handleSave}
              config={{ aspectRatio: "free" }}
            >
              <Button variant="outline">Free Aspect Ratio</Button>
            </GlobalImageEditor>
            <GlobalImageEditor
              imageSrc={currentImage}
              onSave={handleSave}
              config={{ aspectRatio: 1 }}
            >
              <Button variant="outline">Square Only (1:1)</Button>
            </GlobalImageEditor>
            <GlobalImageEditor
              imageSrc={currentImage}
              onSave={handleSave}
              config={{ aspectRatio: 16 / 9 }}
            >
              <Button variant="outline">Widescreen (16:9)</Button>
            </GlobalImageEditor>
            <GlobalImageEditor
              imageSrc={currentImage}
              onSave={handleSave}
              config={{ aspectRatio: 3 / 4 }}
            >
              <Button variant="outline">Portrait (3:4)</Button>
            </GlobalImageEditor>
          </div>
        </div>

        {/* Tab Restriction Examples */}
        <div className="rounded-lg bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold">
            Tab Restriction Examples
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            <GlobalImageEditor
              imageSrc={currentImage}
              onSave={handleSave}
              config={{ aspectRatio: "free", allowedTabs: ["Crop"] }}
            >
              <Button variant="outline">Crop Only</Button>
            </GlobalImageEditor>
            <GlobalImageEditor
              imageSrc={currentImage}
              onSave={handleSave}
              config={{ aspectRatio: "free", allowedTabs: ["Filter"] }}
            >
              <Button variant="outline">Filter Only</Button>
            </GlobalImageEditor>
            <GlobalImageEditor
              imageSrc={currentImage}
              onSave={handleSave}
              config={{ aspectRatio: 1, allowedTabs: ["Crop", "Adjust"] }}
            >
              <Button variant="outline">Square + Crop & Adjust</Button>
            </GlobalImageEditor>
          </div>
        </div>
      </div>
    </div>
  );
}
