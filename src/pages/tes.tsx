"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Upload, Edit } from "lucide-react"
import GlobalImageEditor from "@/components/shared/ImageEditor"

export default function DemoPage() {
    const [editedImage, setEditedImage] = useState<string | null>(null)
    const [currentImage, setCurrentImage] = useState<string>("/placeholder.svg?height=400&width=400")
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (file) {
            const reader = new FileReader()
            reader.onload = (e) => {
                const result = e.target?.result as string
                setCurrentImage(result)
                setEditedImage(null) // Reset edited image when new image is uploaded
            }
            reader.readAsDataURL(file)
        }
    }

    const handleSave = (imageData: string) => {
        setEditedImage(imageData)
        console.log("Image saved:", imageData.substring(0, 50) + "...")
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-6xl mx-auto">
                <h1 className="text-3xl font-bold mb-8">Global Image Editor Demo</h1>

                {/* Image Upload Section */}
                <div className="bg-white rounded-lg p-6 shadow-sm mb-8">
                    <h2 className="text-xl font-semibold mb-4">Upload New Image</h2>
                    <div className="flex items-center gap-4">
                        <Button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2">
                            <Upload className="w-4 h-4" />
                            Upload Image
                        </Button>
                        <span className="text-sm text-gray-600">Supports JPG, PNG, GIF up to 10MB</span>
                    </div>
                    <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                    {/* Current Image */}
                    <div className="bg-white rounded-lg p-6 shadow-sm">
                        <h2 className="text-xl font-semibold mb-4">Current Image</h2>
                        <img
                            src={currentImage || "/placeholder.svg"}
                            alt="Current"
                            className="w-full h-64 object-cover rounded-lg mb-4"
                        />
                        <GlobalImageEditor imageSrc={currentImage} onSave={handleSave} config={{ aspectRatio: "free" }}>
                            <Button className="w-full">
                                <Edit className="mr-2 h-4 w-4" />
                                Edit Image (Free Aspect)
                            </Button>
                        </GlobalImageEditor>
                    </div>

                    {/* Edited Image */}
                    <div className="bg-white rounded-lg p-6 shadow-sm">
                        <h2 className="text-xl font-semibold mb-4">Edited Image</h2>
                        {editedImage ? (
                            <img
                                src={editedImage || "/placeholder.svg"}
                                alt="Edited"
                                className="w-full h-64 object-cover rounded-lg mb-4"
                            />
                        ) : (
                            <div className="w-full h-64 bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                                <span className="text-gray-500">No edited image yet</span>
                            </div>
                        )}
                        <Button
                            variant="outline"
                            className="w-full bg-transparent"
                            disabled={!editedImage}
                            onClick={() => {
                                if (editedImage) {
                                    const link = document.createElement("a")
                                    link.download = "edited-image.jpg"
                                    link.href = editedImage
                                    link.click()
                                }
                            }}
                        >
                            Download
                        </Button>
                    </div>
                </div>

                {/* Configuration Examples */}
                <div className="bg-white rounded-lg p-6 shadow-sm mb-8">
                    <h2 className="text-xl font-semibold mb-4">Configuration Examples</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <GlobalImageEditor imageSrc={currentImage} onSave={handleSave} config={{ aspectRatio: "free" }}>
                            <Button variant="outline">Free Aspect Ratio</Button>
                        </GlobalImageEditor>
                        <GlobalImageEditor imageSrc={currentImage} onSave={handleSave} config={{ aspectRatio: 1 }}>
                            <Button variant="outline">Square Only (1:1)</Button>
                        </GlobalImageEditor>
                        <GlobalImageEditor imageSrc={currentImage} onSave={handleSave} config={{ aspectRatio: 16 / 9 }}>
                            <Button variant="outline">Widescreen (16:9)</Button>
                        </GlobalImageEditor>
                        <GlobalImageEditor imageSrc={currentImage} onSave={handleSave} config={{ aspectRatio: 3 / 4 }}>
                            <Button variant="outline">Portrait (3:4)</Button>
                        </GlobalImageEditor>
                    </div>
                </div>

                {/* Tab Restriction Examples */}
                <div className="bg-white rounded-lg p-6 shadow-sm">
                    <h2 className="text-xl font-semibold mb-4">Tab Restriction Examples</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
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
    )
}
