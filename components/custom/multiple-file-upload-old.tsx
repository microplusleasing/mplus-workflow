import { useRef, useState } from "react";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { UploadIcon, Cross1Icon } from "@radix-ui/react-icons";
import Image from "next/image";
import { RequestHeaderSchema } from "@/schemas";

type FileDetails = {
    fileName: string;
    fileType: string;
    fileSize: number;
    fileContent: Blob;
};

type MultipleFileUploadProps = {
    onFilesChange: (files: z.infer<typeof RequestHeaderSchema.shape.files_field>) => void; // Callback to pass files back to the parent
};

const MultipleFileUpload_old = ({ onFilesChange }: MultipleFileUploadProps) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [selectedImages, setSelectedImages] = useState<{ url: string, name: string, size: number, file: File }[]>([]);

    const handleButtonClick = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const handleFileChange = () => {
        if (fileInputRef.current && fileInputRef.current.files) {
            const files = Array.from(fileInputRef.current.files);
            const newImages = files.map(file => ({
                url: URL.createObjectURL(file),
                name: file.name,
                size: file.size,
                file,
            }));
            setSelectedImages(prevImages => {
                const updatedImages = [...prevImages, ...newImages];

                // Pass files back to the parent via callback
                onFilesChange(
                    updatedImages.map(image => ({
                        fileName: image.name,
                        fileType: image.file.type,
                        fileSize: image.size,
                        fileContent: image.file
                    }))
                );
                return updatedImages;
            });

            // Reset file input value to allow re-uploading the same file
            fileInputRef.current.value = "";
        }
    };

    const handleDeleteImage = (index: number) => {
        setSelectedImages(prevImages => {
            const updatedImages = prevImages.filter((_, i) => i !== index);

            // Pass the updated files back to the parent
            onFilesChange(
                updatedImages.map(image => ({
                    fileName: image.name,
                    fileType: image.file.type,
                    fileSize: image.size,
                    fileContent: image.file
                }))
            );
            return updatedImages;
        });
    };

    const formatFileSize = (size: number) => {
        if (size < 1024) return `${size} B`;
        if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
        return `${(size / (1024 * 1024)).toFixed(1)} MB`;
    };

    return (
        <>
            <Button
                type="button"
                variant={"outline"}
                onClick={handleButtonClick}>
                <UploadIcon className="w-6 h-6 mr-2" />
                อัพโหลดเอกสาร (old)
            </Button>
            <div>
                <input
                    type="file"
                    multiple
                    ref={fileInputRef}
                    style={{ display: 'none' }}
                    onChange={handleFileChange}
                />
            </div>
            <div className="flex flex-row space-x-2 gap-x-4 mt-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-6 gap-y-4 m-4">
                    {selectedImages.map((image, index) => (
                        <div key={index} className="relative w-[100px] group">
                            <AspectRatio ratio={16 / 9} className="bg-muted">
                                <Image
                                    src={image.url}
                                    alt={`Selected image ${index + 1}`}
                                    fill
                                    className="h-full w-full rounded-md object-cover border border-gray-300"
                                />
                                <div className="absolute top-0 left-0 bg-black bg-opacity-50 text-white text-xs p-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity">
                                    {image.name}
                                </div>
                                <div className="absolute bottom-0 left-0 bg-black bg-opacity-50 text-white text-xs p-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity">
                                    {formatFileSize(image.size)}
                                </div>
                            </AspectRatio>
                            <button
                                type="button"
                                onClick={() => handleDeleteImage(index)}
                                className="absolute top-1 right-1 bg-white rounded-full p-1 shadow-md"
                            >
                                <Cross1Icon className="w-3 h-3 text-red-500" />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
};

export default MultipleFileUpload_old;
