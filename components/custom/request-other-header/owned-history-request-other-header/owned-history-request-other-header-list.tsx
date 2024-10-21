"use client"

import { AuthDialog } from "@/components/dialog/auth-dialog";
import { PermissionDialog } from "@/components/dialog/permission-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { formatDate } from "@/lib/date";
import { fetchdetailownedcommenthistorybyid, fetchownedhistoryrequestheaderlist } from "@/lib/workflow-service";
import { useEffect, useState } from "react";
import { BarLoader } from "react-spinners";
import { forkJoin, from } from "rxjs";
import EmptyCard from "../../empty-card";
import { X_REQUEST_OTHER_DETAIL_COMMENT, X_REQUEST_OTHER_HEADER } from "@prisma/client";
import { ArrowDownIcon, ArrowUpIcon } from "@radix-ui/react-icons";
import { IOracleUsermap } from "@/lib/oracle-mapping";
import OwnedHistoryCommentHistory from "./owned-history-comment-history";
import { NotFoundDialog } from "@/components/dialog/not-found-dialog";

interface OwnedHistoryRequestOtherHeaderListProps {
    doc_id: string

}

const OwnedHistoryRequestOtherHeaderList = ({
    doc_id,
}: OwnedHistoryRequestOtherHeaderListProps) => {

    /*... auth dialog ... */
    const [openAuthDialog, setOpenAuthDialog] = useState<boolean>(false)
    /* ... permission dialog ... */
    const [openPermissionDialog, setOpenPermissionDialog] = useState<boolean>(false)
    /* ... not found dialog ... */
    const [openNotFoundDialog, setOpenNotFoundDialog] = useState<boolean>(false)

    const [loading, setLoading] = useState(true);
    /* ... ownedHistoryRequest ... */
    const [ownedHistoryRequest, setOwnedHisotryRequest] = useState<(X_REQUEST_OTHER_HEADER & {
        X_SUBJECT_LOA: {
            SUBJECT_NAME: string;
        };
    }) | undefined>(undefined)
    /* ... OwnedHistoryCommentHistory ... */
    const [ownedHistoryCommentHistory, setOwnedHistoryCommentHistory] = useState<(X_REQUEST_OTHER_DETAIL_COMMENT & {
        X_REQUEST_OTHER_DETAIL: {
            FILE_COUNT_ATTACHED: number;
            DETAIL_ID: string;
        }[];
    } & IOracleUsermap)[]>([])
    const [expandedItems, setExpandedItems] = useState<boolean>(true);

    const toggleAccordion = () => {
        setExpandedItems((prevState) => {
            // Check if the id exists in prevState
            const isExpanded = !prevState

            return isExpanded
        });
    };

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        setLoading(true)
        forkJoin([
            from(fetchownedhistoryrequestheaderlist({ doc_id: doc_id })),
            from(fetchdetailownedcommenthistorybyid(doc_id))
        ]).subscribe({
            next: ([header, detail_list]) => {
                setLoading(false)
                /* ... check authorized ... */
                if (header.responseData.status === 403 || detail_list.responseData.status === 403) {
                    setOpenAuthDialog(true)
                }

                /* ... check permission ... */
                if (header.responseData.status === 401 || detail_list.responseData.status === 401) {
                    setOpenPermissionDialog(true)
                }

                if (header.isError) {
                    /* ... handle error ... */
                    setOpenNotFoundDialog(true)
                } else {
                    setOwnedHisotryRequest(header.responseData.data)
                    setOwnedHistoryCommentHistory(detail_list.responseData.data)
                }



            }, error: (e) => {
                setLoading(false)
            }, complete: () => {
                setLoading(false)
            }
        })
    }
    return (
        <>
            <div className="flex flex-col items-center justify-center w-full">
                {!loading && ownedHistoryRequest ? (
                    <div className="w-[95%]">
                        <Card className="mt-5">
                            <CardHeader>
                                <div className="flex flex-row justify-start">
                                    <CardTitle className="text-xl">
                                        {ownedHistoryRequest.DOC_NO}
                                    </CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="sm: space-y-3 md:space-y-0 md:flex md:flex-row md:justify-between">
                                    <div>
                                        <p>วันที่สร้างรายการ : {ownedHistoryRequest.CREATED_TIME ? formatDate(ownedHistoryRequest.CREATED_TIME) : '-'}</p>
                                    </div>
                                    <div className="text-left">
                                        <p>ประเภทคำขอ : {ownedHistoryRequest.X_SUBJECT_LOA.SUBJECT_NAME}</p>
                                    </div>
                                    <div>
                                        <p>Stage flow : {ownedHistoryRequest.STAGE_LOA}</p>
                                    </div>
                                </div>

                                <div className="flex flex-row mt-5">
                                    <Collapsible
                                        open={expandedItems}
                                        onOpenChange={toggleAccordion}
                                        className="w-full space-y-2"
                                    >
                                        <div className="flex items-center justify-between space-x-4 px-4">
                                            <CollapsibleTrigger asChild>
                                                <Button
                                                    size={"sm"}
                                                    className="flex flex-row items-center justify-center spaxe-x-3"
                                                    type="button"
                                                >
                                                    {expandedItems ? <ArrowUpIcon className="h-3 w-3" /> : <ArrowDownIcon className="h-3 w-3" />}
                                                    &nbsp;{expandedItems ? 'ซ่อน' : 'ดูรายการ'}
                                                </Button>
                                            </CollapsibleTrigger>
                                        </div>
                                        <CollapsibleContent className="space-y-2">
                                            <OwnedHistoryCommentHistory
                                                header_data={ownedHistoryRequest}
                                                detail_data={ownedHistoryCommentHistory}
                                            />
                                        </CollapsibleContent>
                                    </Collapsible>

                                </div>
                            </CardContent>
                        </Card>
                    </div>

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
            </div>
            {/* Auth Dialog */}
            <AuthDialog isOpen={openAuthDialog} />
            {/* Permission Dialog */}
            <PermissionDialog isOpen={openPermissionDialog} />
            {/* Not found */}
            <NotFoundDialog isOpen={openNotFoundDialog}/>
        </>
    );
}

export default OwnedHistoryRequestOtherHeaderList;