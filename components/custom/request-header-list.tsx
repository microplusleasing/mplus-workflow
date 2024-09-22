import { useState } from "react";
import { IResFetchrequestheaderlist } from "@/interfaces/apis/fetchrequestheaderlist/i-res-fetchrequestheaderlist";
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

interface RequestHeaderListProps {
    headerList: IResFetchrequestheaderlist;
    loading: boolean;
}

const RequestHeaderList: React.FC<RequestHeaderListProps> = (
    {
        headerList,
        loading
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
    // Safely handle the case where `headerList.data` might be undefined
    const headers = headerList?.data ?? []; // Provide a default empty array if `data` is undefined

    return (
        <div className="flex flex-col items-center justify-center w-full">
            {!loading && headers.length > 0 ? (
                headers.map((header, i) => (
                    <Card className="w-[95%] mt-5" key={header.DOC_ID}>
                        <CardHeader>
                            <div className="flex flex-row justify-between">
                                <CardTitle className="text-xl">
                                    {header.DOC_NO}
                                </CardTitle>
                                <CardTitle>
                                    <div className="flex flex-row-reverse space-x-reverse space-x-4">
                                        <Button className="bg-rose-600 text-white hover:bg-rose-500 hover:text-white">
                                            <TrashIcon className="h-4 w-4" />
                                            &nbsp;ยกเลิก
                                        </Button>
                                        <Button className="bg-cyan-600 text-white hover:bg-cyan-500 hover:text-white">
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
                                    <p>วันที่สร้างรายการ : {header.CREATED_TIME ? formatDate(header.CREATED_TIME) : '-'}</p>
                                </div>
                                <div className="text-left">
                                    <p>ประเภทคำขอ : {header.X_SUBJECT_LOA.SUBJECT_NAME}</p>
                                </div>
                                <div>
                                    <p>Stage flow : {header.STAGE_LOA}</p>
                                </div>
                            </div>

                            <div className="flex flex-row mt-5">
                                <Collapsible
                                    open={expandedItems[header.DOC_ID]}
                                    onOpenChange={() => { toggleAccordion(header.DOC_ID) }}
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
                                                {expandedItems[header.DOC_ID] ? <ArrowUpIcon className="h-3 w-3" /> : <ArrowDownIcon className="h-3 w-3" />}
                                                &nbsp;{expandedItems[header.DOC_ID] ? 'ซ่อน' : 'ดูรายการ'}
                                            </Button>
                                        </CollapsibleTrigger>
                                    </div>
                                    <CollapsibleContent className="space-y-2">
                                        <TimelineClone data={header}/>
                                    </CollapsibleContent>
                                </Collapsible>

                            </div>
                        </CardContent>
                    </Card>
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

export default RequestHeaderList;
