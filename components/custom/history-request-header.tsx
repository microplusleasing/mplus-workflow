"use client"

import { IResFetchhistoryrequestheaderlist } from "@/interfaces/apis/fetchhistoryrequestheaderlist/i-res-fetchhistoryrequestheaderlist";
import { fetchhistoryrequestheaderlist } from "@/lib/mssql-service";
import { useEffect, useState } from "react";
import { BarLoader } from "react-spinners";
import EmptyCard from "@/components/custom/empty-card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { formatDate } from "@/lib/date"

interface HistoryRequestHeaderProps {
    pagesize: 10
}

const HistoryRequestHeader = ({
    pagesize
}: HistoryRequestHeaderProps) => {
    const [historyRequestHeaderListData, setHistoryRequestHeaderData] = useState<IResFetchhistoryrequestheaderlist | undefined>(undefined);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchdata = async () => {
            const response = await fetchhistoryrequestheaderlist({ pageno: 1, pagesize });

            if (response.isError) {
                setHistoryRequestHeaderData({} as IResFetchhistoryrequestheaderlist)
            }
            setHistoryRequestHeaderData(response.responseData)
            setLoading(false)
        }
        fetchdata();
    }, [])

    const historyRequestHeaderData = historyRequestHeaderListData?.data ?? [];

    return (
        <div className="flex flex-col items-center justify-center w-full">
            {!loading && historyRequestHeaderData.length > 0 ? (
                <div className="rounded-md border w-full">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>DOC_ID</TableHead>
                                <TableHead>หัวข้อ</TableHead>
                                <TableHead>ประเภทคำขอ</TableHead>
                                <TableHead>วันที่สร้างรายการ</TableHead>
                                <TableHead>Stage Flow</TableHead>
                                <TableHead>Stage Description</TableHead>
                                <TableHead>พิมพ์</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {historyRequestHeaderData.map((items) => (
                                <TableRow key={items.DOC_ID}>
                                    <TableCell className="font-medium">{items.DOC_NO}</TableCell>
                                    <TableCell className="w-[200px]">{items.TITLE_NAME}</TableCell>
                                    <TableCell>{items.X_SUBJECT_LOA?.SUBJECT_NAME}</TableCell>
                                    <TableCell>{items.CREATED_TIME ? formatDate(items.CREATED_TIME) : '-'}</TableCell>
                                    {/* Conditional rendering based on is_loa and is_approved */}
                                    <TableCell className="text-center">
                                        {items.IS_LOA ? (
                                            // Show stage_flow when is_loa is 1
                                            items.IS_APPROVED === true ? ((items.STAGE_FLOW ?? 0) + 1).toString() +`/${items.STAGE_LOA}` : (items.STAGE_FLOW)?.toString() + `/${items.STAGE_LOA}`
                                        ) : (
                                            // Show conditional logic based on is_approved
                                            items.IS_APPROVED === true ? (items.STAGE_FLOW)?.toString() + `${items.STAGE_LOA}` : ((items.STAGE_FLOW ?? 0) - 1).toString() + `/${items.STAGE_LOA}`
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right">{items.STAGE_FLOW}</TableCell>
                                    <TableCell>waiting</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            ) : (
                <>
                    {loading ?
                        <>
                            <p className="mb-5">loading...</p>
                            <BarLoader width={'50%'} />

                        </> : <EmptyCard title="ไม่มีประวัติรายการคำขอ" />}
                </>
            )}
        </div>
    )
}

export default HistoryRequestHeader;