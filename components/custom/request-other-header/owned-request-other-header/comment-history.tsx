"use client"

import * as z from "zod";
import { IResFetchdetailcommenthistorybyid } from "@/interfaces/apis/workflow/fetchdetailcommenthistorybyid/i-res-fetchdetailcommenthistorybyid";
import ReadMore from "../../read-more";
import { X_REQUEST_OTHER_DETAIL_ATTACH, X_REQUEST_OTHER_DETAIL_COMMENT, X_REQUEST_OTHER_HEADER } from "@prisma/client";
import { useEffect, useRef, useState } from "react";
import { fetchdetailcommenthistorybyid } from "@/lib/workflow-service";
import { Button } from "@/components/ui/button";
import { formatHour } from "@/lib/date";
import EditRequestHeaderForm from "@/components/forms/form-edit-request-other";
import { useToast } from "@/hooks/use-toast";
import { IOracleUsermap } from "@/lib/oracle-mapping";
import { Skeleton } from "@/components/ui/skeleton";
import GallaryOtherHeaderRequestAttach from "../gallary-other-request-header-attach";
import { BeatLoader } from "react-spinners";
import { EditRequestDetailSchema } from "@/schemas";
import { BaseDialog } from "@/components/dialog/base-dialog";
import RecreateRequestOther from "@/components/forms/form-recreate-request-other";
import { ChatBubbleIcon, ResetIcon } from "@radix-ui/react-icons";
import { AuthDialog } from "@/components/dialog/auth-dialog";

interface CommentHistoryProps {
    data: (X_REQUEST_OTHER_HEADER & {
        X_SUBJECT_LOA: {
            SUBJECT_NAME: string;
        };
    });
    index: number
    onAllowSendRequest: (allow: boolean, index: number) => void
}
/* ... parent component : [OwnedRequestHeaderList] ... */
const CommentHistory = ({
    data,
    index,
    onAllowSendRequest
}: CommentHistoryProps) => {

    /* Auth Dialog */
    const [openAuthDialog, setOpenAuthDialog] = useState(false);

    /* Timeline data */
    const { toast } = useToast()
    const [commentData, setCommentData] = useState<IResFetchdetailcommenthistorybyid | undefined>(undefined);
    const [showLoading, setShowLoading] = useState(false);
    const [loading, setLoading] = useState<boolean>(false);


    const [isEdit, setIsEdit] = useState(new Array(commentData?.data.data.length).fill(false));
    const [isFileInit, setIsFileInit] = useState(new Array(commentData?.data.data.length).fill(false));
    /* ... from สำหรับการแแก้ไขข้อมูล re-create request other header ref ... */
    const editformRef = useRef<{ handleSubmitForm: () => void, isValid: boolean, createSuccess: boolean }>(null)
    const [isFormValid, setIsFormValid] = useState(false);
    const [loadingEditHeader, setLoadingEditHeader] = useState(false);
    const [commentRows, setCommentRows] = useState<number>(5)
    const [fileAttach, setFileAttach] = useState<X_REQUEST_OTHER_DETAIL_ATTACH[][]>([])
    const [editSuccess, setEditSuccess] = useState<boolean>(false)
    const [toastState, setToastState] = useState<{ title: string, description: React.ReactNode, duration: number } | undefined>(undefined);

    /* ... re-create request header ref ... */
    /* .... form สำหระับการสร้าง re-create request header ref .... */
    const formRef = useRef<{ handleSubmitForm: () => void, isValid: boolean, createSuccess: boolean }>(null)
    const [loadingCreateRequest, setLoadingCreateRequest] = useState(false);
    const [openDialogCreateRequestHeader, setOpenDialogCreateRequestHeader] = useState(false);

    /* ... loading dialog ... */
    const [loadingDialog, setLoadingDialog] = useState(false);

    useEffect(() => {
        fetchData();
    }, [])

    useEffect(() => {
        let timer: NodeJS.Timeout | null = null;

        if (loading) {
            // Start a 1-second delay to show loading state
            timer = setTimeout(() => {
                setShowLoading(true);
            }, 1000);
        } else {
            // If loading becomes false, immediately hide the loading indicator
            setShowLoading(false);
        }

        // Cleanup timer when loading changes or component unmounts
        return () => {
            if (timer) clearTimeout(timer);
        };
    }, [loading]);

    useEffect(() => {
        if (toastState) [
            toast({
                title: toastState.title,
                description: toastState.description,
                duration: toastState.duration,
            })
        ]
    }, [toastState])

    const fetchData = async () => {
        setLoading(true)
        const response = await fetchdetailcommenthistorybyid(data.DOC_ID)

        if (response.responseData.status === 403) {
            setOpenAuthDialog(true)
        }

        if (response.isError) {
            setCommentData({} as IResFetchdetailcommenthistorybyid)
        }
        setCommentData(response.responseData)
        onAllowSendRequest(response.responseData.data.can_edit_request, index)
        setLoading(false)
    }

    const handleFormValidityChange = (isValid: boolean) => {
        setIsFormValid(isValid);
    };

    const handleLoadingEditHeader = (loading: boolean) => {
        setLoadingEditHeader(loading)
    }

    const handleEditClick = async (data: (X_REQUEST_OTHER_DETAIL_COMMENT & {
        X_REQUEST_OTHER_DETAIL: {
            FILE_COUNT_ATTACHED: number;
        }[];
    } & IOracleUsermap), index: number) => {
        const comment_rows = data.STAGE_COMMENT ? (Math.ceil(data.STAGE_COMMENT.length / 100)) : 5
        setCommentRows(comment_rows)
        setIsEdit((prev) =>
            prev.map((editState, i) => (i === index ? !editState : editState)))
    }

    const handleFileAttachInit = (files: X_REQUEST_OTHER_DETAIL_ATTACH[], index: number) => {
        setFileAttach((prev) => {
            const newFileAttach = [...prev]
            newFileAttach[index] = files
            return newFileAttach
        })
        setIsFileInit((prev) =>
            prev.map((initState, i) => (i === index ? true : initState))
        );
    }

    const handleFormClose = async (close: boolean, status: 'close' | 'error' | 'success', message: string, index: number) => {

        /* กรณ๊กดปุ่มยกเลิก */
        if (close) {
            setIsEdit((prev) =>
                prev.map((editState, i) => (i === index ? !editState : editState)))
        }

        /*... กรณีกดบันทึก (เรียก api และแก้ไขข้อมูลสำเร็จ)... */
        if (close) {
            if (status === 'success') {
                await fetchData();
                setEditSuccess(prev => !prev)
                setToastState({
                    title: 'แก้ไขข้อมูลสำเร็จ ✅',
                    description: `${message ?? 'อัพเดทข้อมูลสำเร็จ'}`,
                    duration: 5000
                })
            }
        }
    }

    const handleEditSuccess = (values: z.infer<typeof EditRequestDetailSchema>) => {
        /* ... waiting for implement ... */
    }

    /* .... create comment request header ... */
    const handleCreateRequestButtonClick = () => {
        if (!loadingCreateRequest && formRef.current) {
            setLoadingCreateRequest(true);
            formRef.current.handleSubmitForm();
        }
    };

    const handleFormCreateRequestSuccess = (success: boolean, successMessage: string) => {
        setOpenDialogCreateRequestHeader(false)
        toast({
            title: 'สำเร็จ ✅',
            description: successMessage,
            duration: 7000
        });

        fetchData();
    }

    const handleLoadingCreateRequestHeader = () => {
        setLoadingCreateRequest(loading)
    }

    return (
        <div className="ml-3">
            {/* loading */}
            {showLoading && (
                <div className="flex items-center justify-center h-[120px]">
                    <BeatLoader />
                </div>
            )}
            {!showLoading && (
                <h3 className="text-2xl text-gray-700 font-bold mb-6 ml-3">รายละเอียดของ DOC_NO : {data.DOC_NO}</h3>
            )}

            {/* add Comment button */}
            {commentData && commentData.data.can_add_request && (
                <div className="mt-3 mb-5 ml-2">
                    <Button
                        type="button"
                        size={"sm"}
                        onClick={() => {
                            setOpenDialogCreateRequestHeader(true)
                        }}
                        className="text-sm bg-emerald-600 text-white hover:bg-emerald-500 hover:text-white disabled:bg-gray-300 disabled:hover:bg-gray-100 disabled:text-gray-600 disabled:cursor-not-allowed"
                    >
                        เพิ่ม Comment
                    </Button>
                </div>
            )}

            <ol>
                {commentData && commentData.data.data.length !== 0 && commentData.data.data.map((item, index) => (
                    <li key={index} className={`${item.IS_REWORK ? 'border-rose-600' : 'border-green-600'} border-l-2 ${index === commentData.data.data.length - 1 ? 'border-transparent' : ''}`}>
                        <div className="md:flex flex-start">
                            {/* Purple or Green circle, size 1.5 rem */}
                            <div className={`w-6 h-6 flex items-center justify-center rounded-full -ml-3.5 ${item.IS_REWORK ? 'bg-rose-600' : 'bg-green-600'}`}>
                                {item.IS_REWORK ? (
                                    <ResetIcon className="w-3 h-3 text-white" />
                                ) : (
                                    <ChatBubbleIcon className="w-3 h-3 text-white" />
                                )}
                            </div>
                            {/* Card container with padding, rounded corners, shadow, gray background, max width 28rem, margin left 1.5rem, margin bottom 2.5rem */}
                            <div className={`block p-6 rounded-lg shadow-lg bg-gray-100  w-[90%] ml-6 ${index === commentData.data.data.length - 1 ? 'mb-0' : 'mb-10'}`}>

                                {/* Card header */}
                                <div className={`${isEdit[index] ? 'hidden' : ''}`}>
                                    <div className="flex justify-between mb-4">
                                        <p
                                            className="font-medium text-purple-600 hover:text-purple-700 focus:text-purple-800 duration-300 transition ease-in-out text-sm">
                                            {item.STAGE_FLOW ? `Stage  ${item.STAGE_FLOW}  ` : `Requester`}
                                        </p>
                                    </div>
                                    <p className="text-sky-700 mb-2">
                                        ความคิดเห็น&nbsp;:&nbsp;
                                    </p>
                                    {/* Paragraph (content) */}
                                    <ReadMore text={item.STAGE_COMMENT ?? ''} />
                                    {/* file upload (only in case of have relationship which is X_REQUEST_OTHER_DETAIL) */}
                                    <div>
                                        <Skeleton className="m-3 w-full h-[2px]"></Skeleton>
                                    </div>
                                    {/* File upload record */}
                                    {item.X_REQUEST_OTHER_DETAIL.length > 0 && (
                                        <GallaryOtherHeaderRequestAttach
                                            detail_id={item.DETAIL_ID ?? ''}
                                            onFileInit={(files: X_REQUEST_OTHER_DETAIL_ATTACH[]) => {
                                                handleFileAttachInit(files, index)
                                            }}
                                            onFileEditSuccess={editSuccess} />
                                    )}
                                </div>

                                {/* Edit form */}
                                {isEdit[index] && (
                                    <div className="mb-4">
                                        <EditRequestHeaderForm
                                            ref={editformRef}
                                            data={item}
                                            index={index}
                                            fileAttach={fileAttach[index]}
                                            row={commentRows}
                                            onFormvalidityChange={handleFormValidityChange}
                                            onLoading={handleLoadingEditHeader}
                                            onFormClose={handleFormClose}
                                            onEditSuccess={handleEditSuccess}
                                        />
                                    </div>
                                )}

                                {/* Edit button */}
                                {!isEdit[index] && (index === 0) && commentData && commentData.data.can_edit_request && (
                                    <div className="mt-3 mb-3">
                                        <Button
                                            size={"sm"}
                                            disabled={!isFileInit[index]}
                                            className="text-sm bg-emerald-600 text-white hover:bg-emerald-500 hover:text-white disabled:bg-gray-300 disabled:hover:bg-gray-100 disabled:text-gray-600 disabled:cursor-not-allowed"
                                            onClick={() => {
                                                handleEditClick(item, index)
                                            }}>
                                            แก้ไขคำขอ
                                        </Button>
                                    </div>
                                )}
                                {/* footer (comment by , create date) */}
                                <div className="flex justify-between">
                                    <div className="flex-col">
                                        <p
                                            className="mt-2 text-[12px] text-purple-600 hover:text-purple-700 focus:text-purple-800 duration-300 transition ease-in-out text-sm">
                                            {commentData.data.data[index].X_REQUEST_OTHER_DETAIL.length !== 0 ? <>Request&nbsp;By&nbsp;&nbsp;:&nbsp;&nbsp;</> : <>Comment&nbsp;By&nbsp;&nbsp;:&nbsp;&nbsp;</>}{item.oracle_user.full_name}
                                        </p>
                                    </div>
                                    <div className="flex-col">
                                        <p
                                            className="text-[12px] text-purple-600 hover:text-purple-700 focus:text-purple-800 duration-300 transition ease-in-out text-sm">
                                            {item.CREATED_TIME !== null ? (
                                                <>
                                                    {formatHour(item.CREATED_TIME)}
                                                </>
                                            ) : (
                                                ''
                                            )}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </li>
                ))}
            </ol>
            {/* dialog area */}
            {/* add comment Request header */}
            <BaseDialog
                iswide={true}
                disableClickOutside={true}
                disableCloseButton={loadingCreateRequest}
                isOpen={openDialogCreateRequestHeader}
                setIsOpen={setOpenDialogCreateRequestHeader}
                dialogTitle="เพิ่ม Comment"
                dialogDescription=""
                footer={(
                    <>
                        <div className="flex flex-col w-full">
                            {/* loading */}
                            {loadingCreateRequest && (
                                <div className="flex flex-col justify-center items-center space-y-3 mb-5">
                                    <p>
                                        กรุณารอซักครู่ ...
                                    </p>
                                    <BeatLoader />
                                </div>
                            )}
                            <Button
                                type="button"
                                className="w-full"
                                onClick={handleCreateRequestButtonClick}
                                disabled={!isFormValid || loadingCreateRequest}
                            >
                                ยืนยันการเพิ่ม Comment
                            </Button>
                        </div>
                    </>
                )}
            >
                <RecreateRequestOther
                    ref={formRef}
                    onFormvalidityChange={handleFormValidityChange}
                    onFormCreateCommentSuccess={handleFormCreateRequestSuccess}
                    onLoading={handleLoadingCreateRequestHeader}
                    doc_id={data.DOC_ID}
                    doc_no={data.DOC_NO ?? ''}
                />
            </BaseDialog>
            {/* Loading Dialog */}
            <BaseDialog
                disableClickOutside={true}
                disableCloseButton={true}
                dialogTitle="กรุณารอสักครู่"
                dialogDescription=""
                isOpen={loadingDialog}
                setIsOpen={() => false}
            >
                <div className="flex items-center justify-center h-[120px]">
                    <BeatLoader />
                </div>
            </BaseDialog>
            {/* Auth Dialog */}
            <AuthDialog isOpen={openAuthDialog}/>
        </div>

    )
}

export default CommentHistory;

