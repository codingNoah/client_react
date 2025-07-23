import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Edit, Trash2, Replace, UploadCloud } from 'lucide-react';
import GlobalImageEditor from './ImageEditor';

/**
 * Props for the ImageModal component.
 */
interface ImageModalProps {
    /** The trigger element that opens the modal. */
    children: React.ReactNode;
    /** The title displayed in the modal header. */
    title: string;
    /** The URL of the current image to display. Can be null if no image is set. */
    currentImage: string | null;
    /** Callback function when a new image file is selected. */
    onImageSelect: (file: File) => void;
    /** Callback function when the delete button is clicked. */
    onImageDelete: () => void;
    /** Optional callback for the edit button. */
    onEdit?: () => void;
    editorConfig?: {
        aspectRatio?: number | "free" | null;
        allowedTabs?: string[];
    };
}

export function ImageModal({
    children,
    title,
    currentImage: initialImage,
    onImageSelect,
    onImageDelete,
}: ImageModalProps) {
    const [isOpen, setIsOpen] = useState(false);
    // Local state for image preview
    const [currentImage, setCurrentImage] = useState(initialImage);

    // Sync local image state if the prop changes from outside
    useEffect(() => {
        setCurrentImage(initialImage);
    }, [initialImage]);

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            const file = event.target.files[0];
            setCurrentImage(URL.createObjectURL(file)); // Show preview
            onImageSelect(file);
            // The parent component can decide whether to close the modal upon selection.
        }
    };

    const handleDelete = () => {
        onImageDelete();
        setCurrentImage(null); // Immediately update UI
    };

    const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        if (event.dataTransfer.files && event.dataTransfer.files[0]) {
            const file = event.dataTransfer.files[0];
            setCurrentImage(URL.createObjectURL(file)); // Show preview
            onImageSelect(file);
        }
    };

    const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
    };

    const [editorConfig, setEditorConfig] = useState<any>({ aspectRatio: "free" })


    const handleSave = (imageData: string) => {
        setCurrentImage(imageData);
    }

    

    return (
        <>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogTrigger asChild>
                    {children}
                </DialogTrigger>
                <DialogContent className="sm:max-w-[550px] lg:max-w-4xl bg-background text-foreground">
                    <DialogHeader>
                        <DialogTitle>{title}</DialogTitle>
                    </DialogHeader>

                    <div className="mt-4">
                        {currentImage ? (
                            <div>
                                <div className="flex justify-center items-center min-h-[300px] bg-muted rounded-md p-4">
                                    <img src={currentImage} alt="Profile" className="max-w-full max-h-[400px] object-contain rounded-md" />
                                </div>
                                <div className="flex justify-between items-center mt-5">
                                    <div className="flex gap-4">
                                        <GlobalImageEditor
                                            imageSrc={currentImage || "/placeholder.svg"}
                                            onSave={handleSave}
                                            config={editorConfig}
                                        >
                                            <Button variant="outline">
                                                <Edit className="mr-2 h-4 w-4" />
                                                Edit
                                            </Button>
                                        </GlobalImageEditor>
                                        <Button asChild variant="outline">
                                            <Label className="cursor-pointer flex items-center">
                                                <Replace className="mr-2 h-4 w-4" />
                                                Change
                                                <Input type="file" onChange={handleFileSelect} className="hidden" accept="image/*" />
                                            </Label>
                                        </Button>
                                    </div>
                                    <Button onClick={handleDelete} variant="destructive">
                                        <Trash2 className="mr-2 h-4 w-4" />
                                        Delete
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <div
                                onDrop={handleDrop}
                                onDragOver={handleDragOver}
                                className="flex flex-col justify-center items-center min-h-[300px] p-10 text-center bg-muted/50 border-2 border-dashed border-muted-foreground/50 rounded-lg"
                            >
                                <UploadCloud className="h-12 w-12 text-muted-foreground mb-4" />
                                <p className="mb-2 text-muted-foreground">Drag and drop your image here</p>
                                <p className="mb-4 text-muted-foreground">or</p>
                                <Button asChild variant="outline">
                                    <Label className="cursor-pointer flex items-center">
                                        Select an image
                                        <Input type="file" id="file-upload" className="hidden" onChange={handleFileSelect} accept="image/*" />
                                    </Label>
                                </Button>
                            </div>
                        )}
                    </div>


                </DialogContent>
            </Dialog>
            <GlobalImageEditor
                imageSrc={currentImage || "/placeholder.svg"}
                onSave={handleSave}
                config={editorConfig}
            />
        </>



    );
}
