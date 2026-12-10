import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { IResFetchapproverequestheaderlist } from "@/interfaces/apis/workflow/fetchapproverequestheaderlist/i-res-fetchapproverequestheaderlist";
import { formatDate, formatHour } from "@/lib/date";
import { ResetIcon, ArrowDownIcon, ArrowUpIcon, PaperPlaneIcon, TrashIcon } from "@radix-ui/react-icons";
import { useState } from "react";
import { BarLoader } from "react-spinners";
import EmptyCard from "../../empty-card";
import ApproveCommentHistory from "./approve-comment-history";
import { ConfirmDialog } from "@/components/dialog/confirm-dialog";

interface ApproveRequestHeaderListProps {
    approveHeaderList: IResFetchapproverequestheaderlist;
    loading: boolean;
    onConfirmApproveRequestHeader?: (doc_id: string) => void;
    onConfirmReworkRequestHeader?: (doc_id: string) => void;
}

const ApproveRequestHeaderList: React.FC<ApproveRequestHeaderListProps> = ({
    approveHeaderList,
    loading,
    onConfirmApproveRequestHeader,
    onConfirmReworkRequestHeader
}) => {

    /* ... สร้าง temp ของ approvedHeaderList และ update allow ลงใน temp แทนตัวที่เป็น props ... */
    let tempApproveHeaderList = approveHeaderList;

    const [expandedItems, setExpandedItems] = useState<{ [key: string]: boolean }>({});
    const [allowApproveOrReject, setAllowApproveOrReject] = useState<{ [docId: string]: boolean }>({})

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

    const handleAllowApproveOrReject = (allow: boolean, doc_id: string) => {

        /* ... key by DOC_ID : row positions move when the list refreshes in real time ... */
        setAllowApproveOrReject((prevState) => ({ ...prevState, [doc_id]: allow }))

        const target = tempApproveHeaderList.data.find((row) => row.DOC_ID === doc_id)
        if (target) target.CAN_APPROVED = allow
    }

    /* ... send request confirm dialog ... */
    const [openDialogConfirmApproveRequest, setOpenDialogConfirmApproveRequest] = useState(false);
    const [openDialogConfirmReworkRequest, setOpenDialogConfirmReworkRequest] = useState(false);

    const [docId, setDocId] = useState<string>('');

    const openConfirmApproveDialog = async (doc_id: string) => {
        setDocId(doc_id);
        setOpenDialogConfirmApproveRequest(true);
    }

    const openConfirmReworkDialog = async (doc_id: string) => {
        setDocId(doc_id);
        setOpenDialogConfirmReworkRequest(true);
    }

    const confirmApproveRequestHeader = async (doc_id: string): Promise<void> => {
        if (onConfirmApproveRequestHeader) {
            onConfirmApproveRequestHeader(doc_id)
        }
    }

    const confirmReworkRequestHeader = async (doc_id: string): Promise<void> => {
        if (onConfirmReworkRequestHeader) {
            onConfirmReworkRequestHeader(doc_id)
        }
    }

    const approveHeaders = tempApproveHeaderList?.data ?? []
    return (
        <div className="flex flex-col items-center justify-center w-full">
            {!loading && approveHeaders.length > 0 ? (
                approveHeaders.map((apl, index) => (
                    <div key={apl.DOC_ID} className="w-[95%]">
                        <Card className="mt-5">
                            <CardHeader>
                                <div className="flex flex-row justify-between">
                                    <CardTitle className="text-xl">
                                        {apl.DOC_NO}
                                    </CardTitle>
                                    <CardTitle>
                                        <div className="flex flex-row-reverse space-x-reverse space-x-4">
                                            <Button
                                                type="button"
                                                onClick={() => openConfirmReworkDialog(apl.DOC_ID)}
                                                disabled={!(allowApproveOrReject[apl.DOC_ID] || apl.CAN_APPROVED)}
                                                className="text-sm bg-rose-600 text-white hover:bg-rose-500 hover:text-white disabled:bg-gray-300 disabled:hover:bg-gray-100 disabled:text-gray-600 disabled:cursor-not-allowed"
                                            // className="bg-rose-600 text-white hover:bg-rose-500 hover:text-white"
                                            >
                                                <ResetIcon className="h-4 w-4" />
                                                &nbsp;Rework
                                            </Button>
                                            <Button
                                                type="button"
                                                onClick={() => openConfirmApproveDialog(apl.DOC_ID)}
                                                disabled={!(allowApproveOrReject[apl.DOC_ID] || apl.CAN_APPROVED)}
                                                className="bg-cyan-600 text-white hover:bg-cyan-500 hover:text-white disabled:bg-gray-300 disabled:hover:bg-gray-100 disabled:text-gray-600 disabled:cursor-not-allowed"
                                            // className="bg-cyan-600 text-white hover:bg-cyan-500 hover:text-white"
                                            >
                                                <PaperPlaneIcon className="h-4 w-4" />
                                                &nbsp;อนุมัติ
                                            </Button>
                                        </div>
                                    </CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent>
                            <div className="text-xl mb-3">
                                    หัวข้อ : {apl.TITLE_NAME}
                                </div>
                                <div className="sm: space-y-3 md:space-y-0 md:flex md:flex-row md:justify-between">
                                    <div>
                                        <p>วันที่สร้างรายการ : {apl.CREATED_TIME ? formatHour(apl.CREATED_TIME) : '-'}</p>
                                    </div>
                                    <div className="text-left">
                                        <p>ประเภทคำขอ : {apl.X_SUBJECT_LOA.SUBJECT_NAME}</p>
                                    </div>
                                    <div>
                                        <p>Stage flow : {apl.STAGE_LOA}</p>
                                    </div>
                                </div>

                                <div className="flex flex-row mt-5">
                                    <Collapsible
                                        open={expandedItems[apl.DOC_ID]}
                                        onOpenChange={() => { toggleAccordion(apl.DOC_ID) }}
                                        className="w-full space-y-2"
                                    >
                                        <div className="flex items-center justify-between space-x-4 px-4">
                                            <CollapsibleTrigger asChild>
                                                <Button
                                                    size={"sm"}
                                                    className="flex flex-row items-center justify-center spaxe-x-3"
                                                    type="button"
                                                >
                                                    {expandedItems[apl.DOC_ID] ? <ArrowUpIcon className="h-3 w-3" /> : <ArrowDownIcon className="h-3 w-3" />}
                                                    &nbsp;{expandedItems[apl.DOC_ID] ? 'ซ่อน' : 'ดูรายการ'}
                                                </Button>
                                            </CollapsibleTrigger>
                                        </div>
                                        <CollapsibleContent className="space-y-2">
                                            <ApproveCommentHistory
                                                data={apl}
                                                index={index}
                                                onAllowApproveOrReject={(allow) => handleAllowApproveOrReject(allow, apl.DOC_ID)} />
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

                        </> : <EmptyCard title="ไม่มีรายการคำขอรอการอนุมัติ" />}
                </>
            )}
            {/* Dialog */}
            {/* ยืนยันการอนุมัติ  */}
            < ConfirmDialog
                isOpen={openDialogConfirmApproveRequest}
                setIsOpen={setOpenDialogConfirmApproveRequest}
                onConfirm={async () => {
                    await confirmApproveRequestHeader(docId)
                }}
                dialogTitle="ยืนยันการอนุมัติรายการคำขอ ?"
                dialogDescription={[`ยืนยันการอนมัติรายการคำขอ ?`,]}
            />
            {/* ยืนยันการ Rework  */}
            < ConfirmDialog
                isOpen={openDialogConfirmReworkRequest}
                setIsOpen={setOpenDialogConfirmReworkRequest}
                onConfirm={async () => {
                    await confirmReworkRequestHeader(docId)
                }}
                dialogTitle="ยืนยันการ Rework รายการคำขอ ?"
                dialogDescription={[`ยืนยันการ Rework รายการคำขอ ?`,]}
            />
            
        </div>
    );
};

export default ApproveRequestHeaderList;