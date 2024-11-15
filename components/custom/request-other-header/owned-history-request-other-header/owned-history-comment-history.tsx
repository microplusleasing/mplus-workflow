import { AuthDialog } from "@/components/dialog/auth-dialog";
import { BaseDialog } from "@/components/dialog/base-dialog";
import { Button } from "@/components/ui/button";
import { formatHour } from "@/lib/date";
import { IOracleUsermap } from "@/lib/oracle-mapping";
import { X_REQUEST_OTHER_DETAIL_ATTACH, X_REQUEST_OTHER_DETAIL_COMMENT, X_REQUEST_OTHER_HEADER } from "@prisma/client";
import { ChatBubbleIcon, ResetIcon } from "@radix-ui/react-icons";
import { BeatLoader } from "react-spinners";
import ReadMore from "../../read-more";
import { Skeleton } from "@/components/ui/skeleton";
import GallaryOtherHeaderRequestAttach from "../gallary-other-request-header-attach";
import { useState } from "react";

interface OwnedHistoryCommentHistoryProps {
    header_data: (X_REQUEST_OTHER_HEADER & {
        X_SUBJECT_LOA: {
            SUBJECT_NAME: string;
        };
    }),
    detail_data: (X_REQUEST_OTHER_DETAIL_COMMENT & {
        X_REQUEST_OTHER_DETAIL: {
            FILE_COUNT_ATTACHED: number;
            DETAIL_ID: string;
        }[];
    } & IOracleUsermap)[]
}

const OwnedHistoryCommentHistory = ({
    header_data,
    detail_data
}: OwnedHistoryCommentHistoryProps) => {

    const [isFileInit, setIsFileInit] = useState(new Array(detail_data.length).fill(false));
    let fileAttach = [] as X_REQUEST_OTHER_DETAIL_ATTACH[]

    const handleFileAttachInit = (files: X_REQUEST_OTHER_DETAIL_ATTACH[], index: number) => {
        fileAttach = files
        setIsFileInit((prev) =>
            prev.map((initState, i) => (i === index ? true : initState))
        );
    }
    return (
        <div className="ml-3">
            {/* loading */}


            <h3 className="text-2xl text-gray-700 font-bold mb-6 ml-3">รายละเอียดของ DOC_NO : {header_data.DOC_NO}</h3>


            <ol>
                {detail_data && detail_data.length !== 0 && detail_data?.map((item, index) => (
                    <li key={index} className={`${item.IS_REWORK ? 'border-rose-600' : 'border-green-600'} border-l-2 ${index === detail_data.length - 1 ? 'border-transparent' : ''}`}>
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
                            <div className={`block p-6 rounded-lg shadow-lg bg-gray-100  w-[90%] ml-6 ${index === detail_data.length - 1 ? 'mb-0' : 'mb-10'}`}>

                                {/* Card header */}
                                <div>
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
                                    {item.DETAIL_ID && (
                                        <GallaryOtherHeaderRequestAttach
                                            detail_id={item.DETAIL_ID ?? ''}
                                            onFileInit={(files: X_REQUEST_OTHER_DETAIL_ATTACH[]) => {
                                                handleFileAttachInit(files, index)
                                            }}
                                            onFileEditSuccess={true} />
                                    )}
                                </div>


                                {/* footer (comment by , create date) */}
                                <div className="flex justify-between">
                                    <div className="flex-col">
                                        <p
                                            className="mt-2 text-[12px] text-purple-600 hover:text-purple-700 focus:text-purple-800 duration-300 transition ease-in-out text-sm">
                                            {detail_data[index].X_REQUEST_OTHER_DETAIL.length !== 0 ? <>Request&nbsp;By&nbsp;&nbsp;:&nbsp;&nbsp;</> : <>Comment&nbsp;By&nbsp;&nbsp;:&nbsp;&nbsp;</>}{item.oracle_user.full_name}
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
        </div>

    )
}

export default OwnedHistoryCommentHistory;