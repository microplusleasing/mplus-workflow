import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { IResFetchapproverequestheaderlist } from "@/interfaces/apis/fetchapproverequestheaderlist/i-res-fetchapproverequestheaderlist";
import { formatDate } from "@/lib/date";
import { ResetIcon, ArrowDownIcon, ArrowUpIcon, PaperPlaneIcon, TrashIcon } from "@radix-ui/react-icons";
import { useState } from "react";
import { BarLoader } from "react-spinners";
import EmptyCard from "../../empty-card";
import ApproveCommentHistory from "./approve-comment-history";

interface ApproveRequestHeaderListProps {
    approveHeaderList: IResFetchapproverequestheaderlist;
    loading: boolean;
}

const ApproveRequestHeaderList: React.FC<ApproveRequestHeaderListProps> = ({
    approveHeaderList,
    loading
}) => {

    /* ... สร้าง temp ของ approvedHeaderList และ update allow ลงใน temp แทนตัวที่เป็น props ... */
    let tempApproveHeaderList = approveHeaderList;

    const [expandedItems, setExpandedItems] = useState<{ [key: string]: boolean }>({});
    const [allowApproveOrReject, setAllowApproveOrReject] = useState(new Array(approveHeaderList.data.length).fill(false))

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

    const handleAllowApproveOrReject = (allow: boolean, index: number) => {

        setAllowApproveOrReject((prevState) => {
            const newState = [...prevState];
            newState[index] = allow;
            return newState;
        })

        tempApproveHeaderList.data[index].IS_APPROVED = allow
    }

    const approveHeaders = tempApproveHeaderList?.data ?? []
    return (
        <div className="flex flex-col items-center justify-center w-full">
            {!loading && approveHeaders.length > 0 ? (
                approveHeaders.map((apl, i) => (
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
                                                disabled={!(allowApproveOrReject[i] || apl.IS_APPROVED)}
                                                className="text-sm bg-rose-600 text-white hover:bg-rose-500 hover:text-white disabled:bg-gray-300 disabled:hover:bg-gray-100 disabled:text-gray-600 disabled:cursor-not-allowed">
                                                <ResetIcon className="h-4 w-4" />
                                                &nbsp;Rework
                                            </Button>
                                            <Button
                                                disabled={!(allowApproveOrReject[i] || apl.IS_APPROVED)}
                                                className="bg-cyan-600 text-white hover:bg-cyan-500 hover:text-white disabled:bg-gray-300 disabled:hover:bg-gray-100 disabled:text-gray-600 disabled:cursor-not-allowed">
                                                <PaperPlaneIcon className="h-4 w-4" />
                                                &nbsp;อนุมัติ
                                            </Button>
                                        </div>
                                    </CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="sm: space-y-3 md:space-y-0 md:flex md:flex-row md:justify-between">
                                    <div>
                                        <p>วันที่สร้างรายการ : {apl.CREATED_TIME ? formatDate(apl.CREATED_TIME) : '-'}</p>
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
                                                index={i}
                                                onAllowApproveOrReject={handleAllowApproveOrReject} />
                                        </CollapsibleContent>
                                    </Collapsible>

                                </div>
                            </CardContent>
                        </Card>
                    </div>
                ))
            ) : (<>
                {loading ?
                    <>
                        <p className="mb-5">loading...</p>
                        <BarLoader width={'50%'} />

                    </> : <EmptyCard title="ไม่มีรายการคำขอรอการอนุมัติ" />}</>)}
        </div>
    );
}

export default ApproveRequestHeaderList;