import { useState } from "react";
import { IResFetchowedrequestheaderlist } from "@/interfaces/apis/fetchowedrequestheaderlist/i-res-fetchowedrequestheaderlist";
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
import TimelineClone from "./timelineclone";
import { ConfirmDialog } from "../dialog/confirm-dialog";

interface OwedRequestHeaderListProps {
    owedHeaderList: IResFetchowedrequestheaderlist;
    loading: boolean;
    onConfirmRequestHeader?: (doc_id: string) => void;
}

const OwedRequestHeaderList: React.FC<OwedRequestHeaderListProps> = (
    {
        owedHeaderList,
        loading,
        onConfirmRequestHeader,
    }
) => {

    const [expandedItems, setExpandedItems] = useState<{ [key: string]: boolean }>({});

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

    /* ... confirm dialog ... */
    const [openDialogConfirmRequest, setOpenDialogConfirmRequest] = useState(false);
    const [docId, setDocId] = useState<string>('');


    const openConfirmDialog = async (doc_id: string) => {
        setDocId(doc_id);
        setOpenDialogConfirmRequest(true);
    }

    const confirmRequestHeader = async (doc_id: string): Promise<void> => {
        if (onConfirmRequestHeader) {
            onConfirmRequestHeader(doc_id)
        }
    }
    
    // Safely handle the case where `headerList.data` might be undefined
    const owedHeaders = owedHeaderList?.data ?? []; // Provide a default empty array if `data` is undefined

    return (
        <div className="flex flex-col items-center justify-center w-full">
            {!loading && owedHeaders.length > 0 ? (
                owedHeaders.map((owedHeaders, i) => (
                    <div key={owedHeaders.DOC_ID} className="w-[95%]">
                        <Card className="mt-5">
                            <CardHeader>
                                <div className="flex flex-row justify-between">
                                    <CardTitle className="text-xl">
                                        {owedHeaders.DOC_NO}
                                    </CardTitle>
                                    <CardTitle>
                                        <div className="flex flex-row-reverse space-x-reverse space-x-4">
                                            <Button className="bg-rose-600 text-white hover:bg-rose-500 hover:text-white">
                                                <TrashIcon className="h-4 w-4" />
                                                &nbsp;ยกเลิก
                                            </Button>
                                            <Button
                                                onClick={() => openConfirmDialog(owedHeaders.DOC_ID)}
                                                className="bg-cyan-600 text-white hover:bg-cyan-500 hover:text-white">
                                                <PaperPlaneIcon className="h-4 w-4" />
                                                &nbsp;ส่งคำขอ
                                            </Button>
                                        </div>
                                    </CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="sm: space-y-3 md:space-y-0 md:flex md:flex-row md:justify-between">
                                    <div>
                                        <p>วันที่สร้างรายการ : {owedHeaders.CREATED_TIME ? formatDate(owedHeaders.CREATED_TIME) : '-'}</p>
                                    </div>
                                    <div className="text-left">
                                        <p>ประเภทคำขอ : {owedHeaders.X_SUBJECT_LOA.SUBJECT_NAME}</p>
                                    </div>
                                    <div>
                                        <p>Stage flow : {owedHeaders.STAGE_LOA}</p>
                                    </div>
                                </div>

                                <div className="flex flex-row mt-5">
                                    <Collapsible
                                        open={expandedItems[owedHeaders.DOC_ID]}
                                        onOpenChange={() => { toggleAccordion(owedHeaders.DOC_ID) }}
                                        className="w-full space-y-2"
                                    >
                                        <div className="flex items-center justify-between space-x-4 px-4">
                                            <CollapsibleTrigger asChild>
                                                {/* <Button variant="ghost" size="sm">
                                                <CaretSortIcon className="h-4 w-4" />
                                                <span className="sr-only">Toggle</span>
                                                </Button> */}
                                                <Button
                                                    size={"sm"}
                                                    className="flex flex-row items-center justify-center spaxe-x-3"
                                                    type="button"
                                                >
                                                    {expandedItems[owedHeaders.DOC_ID] ? <ArrowUpIcon className="h-3 w-3" /> : <ArrowDownIcon className="h-3 w-3" />}
                                                    &nbsp;{expandedItems[owedHeaders.DOC_ID] ? 'ซ่อน' : 'ดูรายการ'}
                                                </Button>
                                            </CollapsibleTrigger>
                                        </div>
                                        <CollapsibleContent className="space-y-2">
                                            <TimelineClone 
                                            data={owedHeaders} 
                                            />
                                        </CollapsibleContent>
                                    </Collapsible>

                                </div>
                            </CardContent>
                        </Card>
                        {/* ยืนยันการส่ง SMS / QR Code  */}
                        < ConfirmDialog
                            isOpen={openDialogConfirmRequest}
                            setIsOpen={setOpenDialogConfirmRequest}
                            onConfirm={async () => {
                                await confirmRequestHeader(docId)
                            }}
                            dialogTitle="ยืนยันการส่งรายการคำขอ ?"
                            dialogDescription={[`ยืนยันการส่งรายการคำขอ ?`, owedHeaders.X_SUBJECT_LOA.SUBJECT_NAME]}
                        />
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
        </div>
    );
};

export default OwedRequestHeaderList;
