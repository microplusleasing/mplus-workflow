import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { UploadIcon, Cross1Icon } from "@radix-ui/react-icons";
import Image from "next/image";

const MultipleFileUpload = () => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [selectedImages, setSelectedImages] = useState<string[]>([]);

    const handleButtonClick = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const handleFileChange = () => {
        if (fileInputRef.current && fileInputRef.current.files) {
            const files = Array.from(fileInputRef.current.files);
            const imageUrls = files.map(file => URL.createObjectURL(file));
            setSelectedImages(prevImages => [...prevImages, ...imageUrls]);
        }
    };

    const handleDeleteImage = (index: number) => {
        setSelectedImages(prevImages => prevImages.filter((_, i) => i !== index));
    };

    return (
        <>
            <Button variant={"outline"} onClick={handleButtonClick}>
                <UploadIcon className="w-6 h-6 mr-2" />
                อัพโหลดเอกสาร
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
                    {selectedImages.map((src, index) => (
                        <div key={index} className="relative w-[250px]">
                            <AspectRatio ratio={16 / 9} className="bg-muted">
                                <Image
                                    src={src}
                                    alt={`Selected image ${index + 1}`}
                                    fill
                                    className="h-full w-full rounded-md object-cover shadow-lg"
                                />
                            </AspectRatio>
                            <button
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
}

export default MultipleFileUpload;