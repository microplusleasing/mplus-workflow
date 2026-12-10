import { useState } from "react";
import { IResFetchownedrequestheaderlist } from "@/interfaces/apis/workflow/fetchownedrequestheaderlist/i-res-fetchownedrequestheaderlist";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrashIcon, PaperPlaneIcon, ArrowDownIcon, ArrowUpIcon } from "@radix-ui/react-icons";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible"
// import Timeline from "@/components/custom/timeline";
import { formatDate } from "@/lib/date";
import EmptyCard from "@/components/custom/empty-card";
import { BarLoader } from "react-spinners";
import { ConfirmDialog } from "../../../dialog/confirm-dialog";
import CommentHistory from "./comment-history";

/* ... to do work ... */
/* ... เพื่มเงื่อนไขการส่งคำขอ ในกรณีที่มีการ rework ต้องเช็คว่ามีการแก้ไขข้อมูล (สร้าง comment , detail ใหม่) ที่ปุ่มส่งคำขอ .... 
API ที่เกี่ยวข้อง 
fetchdetailcommenthistorybyid => ต้องเพื่มค่า can_add_request, can_edit_request และ re structure การ validate ใหม่ 
sendrequestheader => เบื้องต้นต้องตรวจสอบว่าคำขอ (request) สามารถอนุมัติได้ไหม 
สร้าง api อีกเส้นเพื่อเอาไว้ เพื่ม comment (include file attach) ...*/
interface OwnedRequestHeaderListProps {
    ownedHeaderList: IResFetchownedrequestheaderlist;
    loading: boolean;
    onConfirmRequestHeader?: (doc_id: string) => void;
    onCancleRequestHeader?: (doc_id: string) => void;
}

/* ... PARENT COMPONENT : [page.tsx (workflow)] ... */
const OwnedRequestHeaderList: React.FC<OwnedRequestHeaderListProps> = (
    {
        ownedHeaderList,
        loading,
        onConfirmRequestHeader,
        onCancleRequestHeader
    }
) => {

    /* ... สร้าง temp ของ requestHeaderList และ update allow ลงใน temp แทนตัวที่เป็น props ... */
    let tempownedHeaderList = ownedHeaderList;

    const [expandedItems, setExpandedItems] = useState<{ [key: string]: boolean }>({});
    const [allowRequest, setAllowRequest] = useState<{ [docId: string]: boolean }>({})


    // Toggle accordion using the document's unique ID
    const toggleAccordion = (id: string) => {
        setExpandedItems((prevState) => {
            // Check if the id exists in prevState
            const isExpanded = prevState.hasOwnProperty(id) ? prevState[id] : false;

            return {
                ...prevState,
                [id]: !isExpanded, // Toggle the specific item's state
            };
        });
    };

    const handleAllowSendRequest = (allow: boolean, doc_id: string) => {

        /* ... key by DOC_ID : row positions move when the list refreshes in real time ... */
        setAllowRequest((prevState) => ({ ...prevState, [doc_id]: allow }))

        const target = tempownedHeaderList.data.find((row) => row.DOC_ID === doc_id)
        if (target) target.CAN_REQUEST = allow
    }

    /* ... send request confirm dialog ... */
    const [openDialogConfirmRequest, setOpenDialogConfirmRequest] = useState(false);
    const [openDialogCancleRequest, setOpenDialogCancleRequest] = useState(false);
    const [docId, setDocId] = useState<string>('');
    const [docNo, setDocNo] = useState<string>('');

    const openConfirmDialog = async (doc_id: string, doc_no: string) => {
        setDocId(doc_id);
        setDocNo(doc_no);
        setOpenDialogConfirmRequest(true);
    }

    const onClickCancleRequest = async (doc_id: string, doc_no: string) => {
        setDocId(doc_id);
        setDocNo(doc_no);
        setOpenDialogCancleRequest(true)
    }

    const confirmRequestHeader = async (doc_id: string): Promise<void> => {
        if (onConfirmRequestHeader) {
            onConfirmRequestHeader(doc_id)
        }
    }

    const confirmCancleRequestHeader = async (doc_id: string): Promise<void> => {
        if (onCancleRequestHeader) {
            onCancleRequestHeader(doc_id)
        }
    }

    const findloanamebydocid = (doc_id: string) => {
        const ownedHeaders = ownedHeaderList?.data ?? [];
        const ownedHeader = ownedHeaders.find((header) => header.DOC_ID === doc_id);
        return ownedHeader?.X_SUBJECT_LOA.SUBJECT_NAME;
    }

    // Safely handle the case where `headerList.data` might be undefined
    const ownedHeaders = tempownedHeaderList?.data ?? []; // Provide a default empty array if `data` is undefined

    return (
        <div className="flex flex-col items-center justify-center w-full">
            {!loading && ownedHeaders.length > 0 ? (
                ownedHeaders.map((ol, index) => (
                    <div key={ol.DOC_ID} className="w-[95%]">
                        <Card className="mt-5">
                            <CardHeader>
                                <div className="flex flex-row justify-between">
                                    <CardTitle className="text-xl">
                                        {ol.DOC_NO}
                                    </CardTitle>
                                    <CardTitle>
                                        <div className="flex flex-row-reverse space-x-reverse space-x-4">
                                            <Button
                                                onClick={() => onClickCancleRequest(ol.DOC_ID, ol.DOC_NO ?? '')}
                                                className="text-sm bg-rose-600 text-white hover:bg-rose-500 hover:text-white disabled:bg-gray-300 disabled:hover:bg-gray-100 disabled:text-gray-600 disabled:cursor-not-allowed"
                                            >
                                                <TrashIcon className="h-4 w-4" />
                                                &nbsp;ยกเลิก
                                            </Button>
                                            <Button
                                                onClick={() => openConfirmDialog(ol.DOC_ID, ol.DOC_NO ?? '')}
                                                disabled={!(allowRequest[ol.DOC_ID] || ol.CAN_REQUEST)}
                                                className="bg-cyan-600 text-white hover:bg-cyan-500 hover:text-white disabled:bg-gray-300 disabled:hover:bg-gray-100 disabled:text-gray-600 disabled:cursor-not-allowed"
                                            >
                                                <PaperPlaneIcon className="h-4 w-4" />
                                                &nbsp;ส่งคำขอ
                                            </Button>
                                        </div>
                                    </CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="text-xl mb-3">
                                    หัวข้อ : {ol.TITLE_NAME}
                                </div>
                                <div className="sm: space-y-3 md:space-y-0 md:flex md:flex-row md:justify-between">
                                    <div>
                                        <p>วันที่สร้างรายการ : {ol.CREATED_TIME ? formatDate(ol.CREATED_TIME) : '-'}</p>
                                    </div>
                                    <div className="text-left">
                                        <p>ประเภทคำขอ : {ol.X_SUBJECT_LOA.SUBJECT_NAME}</p>
                                    </div>
                                    <div>
                                        <p>Stage flow : {ol.STAGE_LOA}</p>
                                    </div>
                                </div>

                                <div className="flex flex-row mt-5">
                                    <Collapsible
                                        open={expandedItems[ol.DOC_ID]}
                                        onOpenChange={() => { toggleAccordion(ol.DOC_ID) }}
                                        className="w-full space-y-2"
                                    >
                                        <div className="flex items-center justify-between space-x-4 px-4">
                                            <CollapsibleTrigger asChild>
                                                <Button
                                                    size={"sm"}
                                                    className="flex flex-row items-center justify-center spaxe-x-3"
                                                    type="button"
                                                >
                                                    {expandedItems[ol.DOC_ID] ? <ArrowUpIcon className="h-3 w-3" /> : <ArrowDownIcon className="h-3 w-3" />}
                                                    &nbsp;{expandedItems[ol.DOC_ID] ? 'ซ่อน' : 'ดูรายการ'}
                                                </Button>
                                            </CollapsibleTrigger>
                                        </div>
                                        <CollapsibleContent className="space-y-2">
                                            <CommentHistory
                                                data={ol}
                                                index={index}
                                                onAllowSendRequest={(allow) => handleAllowSendRequest(allow, ol.DOC_ID)}
                                            />
                                        </CollapsibleContent>
                                    </Collapsible>

                                </div>
                            </CardContent>
                        </Card>
                    </div>
                ))
            ) : (
                <>
                    {loading ?
                        <>
                            <p className="mb-5">loading...</p>
                            <BarLoader width={'50%'} />
                        </> : <EmptyCard title="ไม่มีรายการคำขอ" />}
                </>
            )}
            {/* Dialog */}
            {/* ยืนยันการส่งคำขอ  */}
            < ConfirmDialog
                isOpen={openDialogConfirmRequest}
                setIsOpen={setOpenDialogConfirmRequest}
                onConfirm={async () => {
                    await confirmRequestHeader(docId)
                }}
                dialogTitle="ยืนยันการส่งรายการคำขอ ?"
                dialogDescription={[`ยืนยันการส่งรายการคำขอ ?`, findloanamebydocid(docId) || 'Unknown']}
            />
            {/* ยกเลิกคำขอ  */}
            < ConfirmDialog
                isOpen={openDialogCancleRequest}
                setIsOpen={setOpenDialogCancleRequest}
                onConfirm={async () => {
                    await confirmCancleRequestHeader(docId)
                }}
                dialogTitle="ยืนยันการยกเลิกคำขอ ?"
                dialogDescription={[`ยืนยันการยกเลิกคำขอ DOC_ID : ${docNo} ?`]}
            />
        </div>
    );
};

export default OwnedRequestHeaderList;
