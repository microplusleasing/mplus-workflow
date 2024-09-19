import { useRef, useState } from "react";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { UploadIcon } from "@radix-ui/react-icons";
import { RequestHeaderSchema } from "@/schemas";

type MultipleFileUploadProps = {
    onFilesChange: (files: z.infer<typeof RequestHeaderSchema.shape.files_field>) => void; // Callback to pass files back to the parent
};

const MultipleFileUpload = ({ onFilesChange }: MultipleFileUploadProps) => {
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
                อัพโหลดเอกสาร (clone)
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

            {/* expirment */}
            <div className="flex flex-wrap">
                {selectedImages.map((image, index) => {
                    const isImageFile = image.file.type.startsWith("image/");
                    // className={isImageFile ? "bg-[rgba(5,5,5,0.4)] hover:bg-[rgba(5,5,5,0.45)]": ""}
                    return (

                        <li
                            key={index}
                            id={URL.createObjectURL(image.file)}
                            className="block p-1 w-1/2 sm:w-1/3 md:w-1/4 lg:w-1/6 xl:w-1/8 h-24"
                        >
                            <article
                                className="group hasImage w-full h-full rounded-md focus:outline-none focus:shadow-outline bg-gray-100 cursor-pointer relative text-transparent hover:text-white shadow-sm"
                            >
                                {/* Image preview element */}
                                {isImageFile && (
                                    <img
                                        alt={image.name}
                                        className="img-preview w-full h-full sticky object-cover rounded-md bg-fixed"
                                        src={image.url}
                                    />
                                )}
                                {/*  Section containing file details and delete button */}

                                <section className={`flex flex-col rounded-md text-xs break-words w-full h-full z-20 absolute top-0 py-2 px-3 ${isImageFile ? "hover:bg-[rgba(5,5,5,0.4)]" : ""}`}>
                                    {/* file name */}
                                    <h1
                                        className={`flex-1 ${isImageFile ? "" : "text-black group-hover:text-customBlue"
                                            }`}
                                    >
                                        {image.name}
                                    </h1>
                                    <div className="flex">
                                        <span
                                            className={isImageFile ? "p-1" : "p-1 text-customBlue"}
                                        >
                                            <i>
                                                {/* icon for image */}
                                                <svg
                                                    className={isImageFile ? "fill-current w-4 h-4 ml-auto pt-1" : "fill-current w-4 h-4 ml-auto pt-1 text-gray-700"}
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="24"
                                                    height="24"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path d={isImageFile ? "M5 8.5c0-.828.672-1.5 1.5-1.5s1.5.672 1.5 1.5c0 .829-.672 1.5-1.5 1.5s-1.5-.671-1.5-1.5zm9 .5l-2.519 4-2.481-1.96-4 5.96h14l-5-8zm8-4v14h-20v-14h20zm2-2h-24v18h24v-18z" : "M15 2v5h5v15h-16v-20h11zm1-2h-14v24h20v-18l-6-6z"} />
                                                </svg>
                                            </i>
                                        </span>

                                        {/* file size */}
                                        <p
                                            className={`p-1 text-xs ${isImageFile ? "" : "text-gray-700"}`}
                                        >
                                            {formatFileSize(image.size)}
                                        </p>
                                        {/* delete button */}
                                        <button
                                            type="button"
                                            onClick={() => handleDeleteImage(index)}
                                            className={`ml-auto focus:outline-none hover:bg-gray-300 p-1 rounded-md ${isImageFile ? "hover:bg-[rgba(5,5,5,0.45)]" : "text-gray-800"}`}
                                        >
                                            <svg
                                                className="pointer-events-none fill-current w-4 h-4 ml-auto"
                                                xmlns="http://www.w3.org/2000/svg"
                                                width="24"
                                                height="24"
                                                viewBox="0 0 24 24"
                                            >
                                                <path className="pointer-events-none" d="M3 6l3 18h12l3-18h-18zm19-4v2h-20v-2h5.711c.9 0 1.631-1.099 1.631-2h5.316c0 .901.73 2 1.631 2h5.711z" />
                                            </svg>
                                        </button>
                                    </div>
                                </section>
                            </article>
                        </li >
                    )
                })}
            </div>
        </>
    );
};

export default MultipleFileUpload;
