import { EditRequestDetailSchema } from "@/schemas";
import { X_REQUEST_OTHER_DETAIL_ATTACH } from "@prisma/client";
import React, { use, useEffect, useRef, useState } from "react";
import { BeatLoader } from "react-spinners";
import * as z from "zod";
import { Button } from "../../../ui/button";
import { UploadIcon } from "@radix-ui/react-icons";
import { useToast } from "@/hooks/use-toast";
interface EditGallaryOtherHeaderRequestAttachProps {
    fileDataProp: X_REQUEST_OTHER_DETAIL_ATTACH[]
    editLoading: boolean
    onFileEditChange: (fiels: z.infer<typeof EditRequestDetailSchema.shape.files_field>) => void
}

const EditGallaryOtherHeaderRequestAttach = ({
    fileDataProp,
    editLoading,
    onFileEditChange,
}: EditGallaryOtherHeaderRequestAttachProps) => {
    const { toast } = useToast();
    const [toastState, setToastState] = useState<{ title: string, description: React.ReactNode, duration: number } | undefined>(undefined);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const [selectedImages, setSelectedImages] = useState<{ url: string, name: string, size: number, file: File }[]>([]);
    const [loading, setLoading] = useState<boolean>(true)

    const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB limit
    const ALLOWED_EXTENSIONS = [
        "application/msword",                      // doc
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",  // docx
        "application/vnd.ms-excel",                // excel (xls)
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",  // excel (xlsx)
        "image/jpeg",                              // jpeg
        "image/bmp",                               // bmp
        "image/tiff",                              // tiff
        "application/pdf"                          // pdf
    ];

    useEffect(() => {
        fetchData();
    }, [])

    useEffect(() => {
        if (toastState) {
            toast({
                title: toastState.title,
                description: toastState.description,
                duration: toastState.duration
            })
        }
    }, [toastState])

    const fetchData = async () => {
        // Convert the attachments to File[]

        if (fileDataProp.length !== 0) {
            const files = fileDataProp.map((attachment) => {
                // Convert FILE_DATA (Buffer) into Blob and then into File object

                //@ts-ignore
                const binaryData = new Uint8Array(attachment.FILE_DATA.data);
                return new File([binaryData], attachment.FILE_NAME, { type: attachment.FILE_TYPE });
            });

            const newImages = files.map(file => ({
                url: URL.createObjectURL(file),
                name: file.name,
                size: file.size,
                file,
            }));

            setSelectedImages(newImages)
        }
        setLoading(false);
    };



    const handleButtonClick = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const handleFileChange = async () => {
        if (fileInputRef.current && fileInputRef.current.files) {
            const files = Array.from(fileInputRef.current.files);

            // Async update for the selected images
            const updatedImages = await new Promise<any[]>((resolve) => {
                setSelectedImages((prevImages) => {
                    const existingFileNames = prevImages.map(image => image.name);
                    let validFilesCount = 0;
                    let errors: string[] = [];

                    const newImages = files.reduce((acc: any[], file) => {
                        if (existingFileNames.includes(file.name)) {
                            errors.push(`ชื่อไฟล์ ${file.name} ซ้ำกับไฟล์ที่มีอยู่แล้ว`);
                        } else if (file.size > MAX_FILE_SIZE) {
                            errors.push(`ไฟล์ ${file.name} มีขนาดใหญ่เกินไป`);
                        } else if (!ALLOWED_EXTENSIONS.includes(file.type)) {
                            errors.push(`ไฟล์ ${file.name} ไม่ใช่ไฟล์รูปภาพ`);
                        } else {
                            acc.push({
                                url: URL.createObjectURL(file),
                                name: file.name,
                                size: file.size,
                                file,
                            });
                            validFilesCount++;
                        }
                        return acc;
                    }, []);

                    // Prepare toast messages here based on success/errors
                    const totalFiles = files.length;
                    if (errors.length > 0) {
                        setToastState({
                            title: `อัพโหลดสำเร็จ ${validFilesCount} จากทั้งหมด ${totalFiles} ไฟล์`,
                            description: (
                                <>
                                    {errors.map((error, index) => (
                                        <p key={index} className="text-sm">{error}</p>
                                    ))}
                                </>
                            ),
                            duration: 5000
                        });
                    } else {
                        setToastState({
                            title: `อัพโหลดสำเร็จทั้งหมด ${validFilesCount} ไฟล์ ✅`,
                            description: "",
                            duration: 5000
                        });
                    }

                    // Return the updated list of images after processing
                    resolve([...prevImages, ...newImages]);
                    return [...prevImages, ...newImages];
                });
            });

            // After the image state is updated, pass the processed files to the parent via callback
            onFileEditChange(
                updatedImages.map(image => ({
                    fileName: image.name,
                    fileType: image.file.type,
                    fileSize: image.size,
                    fileContent: image.file,
                }))
            );

            // Reset the file input value to allow re-uploading the same file
            fileInputRef.current.value = "";
        }
    };




    const handleDeleteImage = (index: number) => {
        // Use a Promise to handle the state update and callback after completion
        const updatedImages = new Promise<{
            url: string;
            name: string;
            size: number;
            file: File;
        }[]>((resolve) => {
            setSelectedImages(prevImages => {
                const newImages = prevImages.filter((_, i) => i !== index);

                // Resolve the updated images after state update
                resolve(newImages);
                return newImages;
            });
        });

        // After state update, pass the updated files to the parent
        updatedImages.then(images => {
            onFileEditChange(
                images.map(image => ({
                    fileName: image.name,
                    fileType: image.file.type,
                    fileSize: image.size,
                    fileContent: image.file
                }))
            );
        });
    };


    const formatFileSize = (size: number) => {
        if (size < 1024) return `${size} B`;
        if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
        return `${(size / (1024 * 1024)).toFixed(1)} MB`;
    };


    return (
        <>
            {/* loading  */}
            {loading && (
                <div className="m-3 flex justify-center">
                    <BeatLoader />
                </div>
            )}
            <Button
                type="button"
                variant={"outline"}
                disabled={editLoading}
                onClick={handleButtonClick}>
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
            {selectedImages && selectedImages.length > 0 && (
                <>
                    <div className="flex flex-wrap">
                        {selectedImages.map((image, index) => {
                            const isImageFile = image.file.type.startsWith("image/");
                            // className={isImageFile ? "bg-[rgba(5,5,5,0.4)] hover:bg-[rgba(5,5,5,0.45)]": ""}
                            return (

                                <div
                                    key={index}
                                    className="block p-1 w-1/2 sm:w-1/3 md:w-1/4 lg:w-1/6 xl:w-1/8 h-24"
                                >
                                    <article
                                        className="group hasImage w-full h-full rounded-md focus:outline-none focus:shadow-outline bg-gray-100 cursor-pointer relative text-transparent hover:text-white shadow-sm"
                                    >
                                        {/* Image preview element */}
                                        {isImageFile && (
                                            <img
                                                alt={image.name ?? ''}
                                                className="img-preview w-full h-full sticky object-cover rounded-md bg-fixed"
                                                src={image.url}
                                            />
                                        )}
                                        {/*  Section containing file details and delete button */}

                                        <section
                                            className={`flex flex-col rounded-md text-xs break-words w-full h-full z-20 absolute top-0 py-2 px-3 ${isImageFile ? "hover:bg-[rgba(5,5,5,0.4)]" : ""}`}
                                        >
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
                                                    disabled={editLoading}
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
                                </div >
                            )
                        })}
                    </div>
                </>
            )}
        </>
    )
}

export default EditGallaryOtherHeaderRequestAttach;