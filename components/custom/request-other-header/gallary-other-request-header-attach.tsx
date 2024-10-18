import { AuthDialog } from "@/components/dialog/auth-dialog";
import { fetchattachfileotherrequestheader } from "@/lib/workflow-service";
import { X_REQUEST_OTHER_DETAIL_ATTACH } from "@prisma/client";
import { useEffect, useState } from "react";
import { BeatLoader } from "react-spinners";
interface GallaryOtherHeaderRequestAttachProps {
    detail_id: string;
    onFileInit: (file_attach: X_REQUEST_OTHER_DETAIL_ATTACH[]) => void;
    onFileEditSuccess: boolean
}

const GallaryOtherHeaderRequestAttach = ({
    detail_id,
    onFileInit,
    onFileEditSuccess
}: GallaryOtherHeaderRequestAttachProps) => {
    /* Auth Dialog */
    const [openAuthDialog, setOpenAuthDialog] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [attachFiles, setAttachFiles] = useState<X_REQUEST_OTHER_DETAIL_ATTACH[]>([]);
    const [fileList, setFileList] = useState<File[]>([]);
    const [loading, setLoading] = useState<boolean>(true)

    useEffect(() => {
        fetchData();
    }, [])

    useEffect(() => {
        setLoading(true)
        fetchData();
    }, [onFileEditSuccess])

    const fetchData = async () => {

        const response = await fetchattachfileotherrequestheader({ detail_id: detail_id })

        if (response.responseData.status === 403) {
            setOpenAuthDialog(true)
        }

        if (response.isError) {
            setError(response.responseData.message);
            return;
        }

        if (response.responseData.status !== 200) {
            setError(response.responseData.message);
            return;
        }

        setAttachFiles(response.responseData.data);

        // Convert the attachments to File[]
        const files = response.responseData.data.map((attachment) => {
            // Convert FILE_DATA (Buffer) into Blob and then into File object

            //@ts-ignore
            const binaryData = new Uint8Array(attachment.FILE_DATA.data);
            const blob = new Blob([binaryData], { type: attachment.FILE_TYPE });
            return new File([binaryData], attachment.FILE_NAME, { type: attachment.FILE_TYPE });
        });



        setFileList(files);
        onFileInit(response.responseData.data)
        setLoading(false);
    };

    const formatFileSize = (size: number) => {
        if (size < 1024) return `${size} B`;
        if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
        return `${(size / (1024 * 1024)).toFixed(1)} MB`;
    };

    const handleDownloadFile = (index: number) => {
        const file = fileList[index];
        const fileURL = URL.createObjectURL(file);
        const a = document.createElement('a');
        a.href = fileURL;
        a.download = file.name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(fileURL);
    }


    const handleViewButton = (index: number) => {
        const file = fileList[index];
        const fileURL = URL.createObjectURL(file);
        window.open(fileURL, '_blank');
    };


    return (
        <>
            {/* loading  */}
            {loading && (
                <div className="m-3 flex justify-center">
                    <BeatLoader />
                </div>
            )}
            {!loading && (<>
                {attachFiles.length > 0 ? (
                    <>
                        <div className="flex flex-wrap">
                            {fileList.map((image, index) => {
                                const isImageFile = image.type.startsWith("image/");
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
                                                    src={URL.createObjectURL(image)}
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
                                                    {/* View button */}
                                                    <button
                                                        type="button"
                                                        onClick={() => handleViewButton(index)}
                                                        className={`ml-auto focus:outline-none hover:bg-gray-300 p-1 rounded-md ${isImageFile ? "hover:bg-[rgba(5,5,5,0.45)]" : "text-gray-800"}`}
                                                    >
                                                        <svg
                                                            className="pointer-events-none fill-current w-4 h-4 ml-auto"
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            width="24"
                                                            height="24"
                                                            viewBox="0 0 24 24"
                                                        >
                                                            <path className="pointer-events-none" d="M12 5c-7.633 0-12 7-12 7s4.367 7 12 7 12-7 12-7-4.367-7-12-7zm0 12c-3.866 0-7-3.134-7-7s3.134-7 7-7 7 3.134 7 7-3.134 7-7 7zm0-10c-1.657 0-3 1.343-3 3s1.343 3 3 3 3-1.343 3-3-1.343-3-3-3z" />
                                                        </svg>
                                                    </button>
                                                    {/* Download button */}
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDownloadFile(index)}
                                                        className={`mr-2 focus:outline-none hover:bg-gray-300 p-1 rounded-md ${isImageFile ? "hover:bg-[rgba(5,5,5,0.45)]" : "text-gray-800"}`}
                                                    >
                                                        <svg
                                                            className="pointer-events-none fill-current w-4 h-4 ml-auto"
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            width="24"
                                                            height="24"
                                                            viewBox="0 0 24 24"
                                                        >
                                                            <path className="pointer-events-none" d="M12 16l-6-6h4V0h4v10h4l-6 6zm-6 2h12v2H6v-2z" />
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
                ) : (
                    <></>
                )}
            </>)}
            {/* Auth dialog`` */}
            <AuthDialog isOpen={openAuthDialog} />
        </>
    )
}

export default GallaryOtherHeaderRequestAttach;