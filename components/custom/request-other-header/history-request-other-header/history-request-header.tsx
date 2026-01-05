"use client"

import { IResFetchhistoryrequestheaderlist, IResFetchhistoryrequestheaderlistData } from "@/interfaces/apis/workflow/fetchhistoryrequestheaderlist/i-res-fetchhistoryrequestheaderlist";
import { fetchhistoryrequestheaderlist } from "@/lib/workflow-service";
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
import { AuthDialog } from "@/components/dialog/auth-dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { CustomPagination } from "@/components/custom/custom-pagination";
import SearchHistoryRequestForm from "@/components/forms/form-search-history-request";


const HistoryRequestHeader = () => {
    /* Auth Dialog */
    const [openAuthDialog, setOpenAuthDialog] = useState(false);

    const { toast } = useToast()

    const [historyRequestHeaderList, setHistoryRequestHeader] = useState<IResFetchhistoryrequestheaderlistData | undefined>(undefined);
    const [loading, setLoading] = useState(true);

    /* ... pagination state ... */
    const page_size = 5
    const [historyRequestHeaderList_currentPage, setHistoryRequestHeaderList_currentPage] = useState(1)
    const [historyRequestHeaderList_pageArrayCount, setHistoryRequestHeaderList_pageArrayCount] = useState<[] | unknown[]>([])


    useEffect(() => {
        fetchdata(1);
    }, [])

    useEffect(() => {

    }, [historyRequestHeaderList, historyRequestHeaderList_currentPage, historyRequestHeaderList_pageArrayCount])

    const fetchdata = async (page_no: number) => {
        try {
            const response = await fetchhistoryrequestheaderlist({ page_no, page_size });

            if (response.responseData.status === 403) {
                setOpenAuthDialog(true)
            }

            if (response.isError) {
                setHistoryRequestHeader(undefined)
                toast({
                    variant: 'default',
                    title: `ผิดพลาด ❌`,
                    description: `${response.responseData.message ?? `โหลดข้อมูลไม่สำเร็จ (no return error) ❌`}`
                })
                return;
            }

            if (response.responseData.status !== 200) {
                toast({
                    variant: 'default',
                    title: `ผิดพลาด ❌`,
                    description: `${response.responseData.message ?? `โหลดข้อมูลไม่สำเร็จ (no return error) ❌`}`
                })
                return;
            }

            if (response.responseData.data.data.length === 0) {
                setHistoryRequestHeader(undefined)
                return;
            }


            if (response.responseData.data.data.length > 0) {
                setHistoryRequestHeader(response.responseData.data);
                setHistoryRequestHeaderList_currentPage(response.responseData.data.currentpage)
                const historyRequestHeaderList_pagecountloop = Array.from({ length: response.responseData.data.pagecount })
                setHistoryRequestHeaderList_pageArrayCount(historyRequestHeaderList_pagecountloop)
            }

        } catch (e: any) {
            /* ... handle error ... */
            const errorMessage = `Error (fetchhistoryrequestheaderlist) : ${e.message ?? `No error message`}`
            toast({
                variant: 'default',
                title: `ผิดพลาด ❌`,
                description: errorMessage
            })
        } finally {
            setLoading(false)
        }
    }

    /* ... handle pagination ... */
    const onClickPreviousPagination_historyRequestHeaderList = async () => {
        try {
            setLoading(true)
            const response = await fetchhistoryrequestheaderlist({
                page_no: historyRequestHeaderList_currentPage - 1,
                page_size
            })

            /* ... handle unauthorized ... */
            if (response.responseData.status === 403) {
                setOpenAuthDialog(true)
            }

            if (response.isError) {
                setHistoryRequestHeader(undefined)
                toast({
                    variant: 'default',
                    title: `ผิดพลาด ❌`,
                    description: `${response.responseData.message ?? `โหลดข้อมูลไม่สำเร็จ (no return error) ❌`}`
                })
                return;
            }

            if (response.responseData.status !== 200) {
                toast({
                    variant: 'default',
                    title: `ผิดพลาด ❌`,
                    description: `${response.responseData.message ?? `โหลดข้อมูลไม่สำเร็จ (no return error) ❌`}`
                })
                return;
            }

            if (response.responseData.data.data.length === 0) {
                setHistoryRequestHeader(undefined)
                return;
            }


            if (response.responseData.data.data.length > 0) {
                setHistoryRequestHeader(response.responseData.data);
                setHistoryRequestHeaderList_currentPage(response.responseData.data.currentpage)
                const historyRequestHeaderList_pagecountloop = Array.from({ length: response.responseData.data.pagecount })
                setHistoryRequestHeaderList_pageArrayCount(historyRequestHeaderList_pagecountloop)
            }

        } catch (error: any) {
            /* ... handle error ... */
            const errorMessage = `Error (fetchhistoryrequestheaderlist) : ${error.message ?? `No error message`}`

            toast({
                variant: 'default',
                title: `ผิดพลาด ❌`,
                description: errorMessage
            })

        } finally {
            setLoading(false)
        }
    }

    const onClickNextPagination_historyRequestHeaderList = async () => {
        try {
            setLoading(true)
            const response = await fetchhistoryrequestheaderlist({
                page_no: historyRequestHeaderList_currentPage + 1,
                page_size
            })

            /* ... handle unauthorized ... */
            if (response.responseData.status === 403) {
                setOpenAuthDialog(true)
            }

            if (response.isError) {
                setHistoryRequestHeader(undefined)
                toast({
                    variant: 'default',
                    title: `ผิดพลาด ❌`,
                    description: `${response.responseData.message ?? `โหลดข้อมูลไม่สำเร็จ (no return error) ❌`}`
                })
                return;
            }

            if (response.responseData.status !== 200) {
                toast({
                    variant: 'default',
                    title: `ผิดพลาด ❌`,
                    description: `${response.responseData.message ?? `โหลดข้อมูลไม่สำเร็จ (no return error) ❌`}`
                })
                return;
            }

            if (response.responseData.data.data.length === 0) {
                setHistoryRequestHeader(undefined)
                return;
            }


            if (response.responseData.data.data.length > 0) {
                setHistoryRequestHeader(response.responseData.data);
                setHistoryRequestHeaderList_currentPage(response.responseData.data.currentpage)
                const historyRequestHeaderList_pagecountloop = Array.from({ length: response.responseData.data.pagecount })
                setHistoryRequestHeaderList_pageArrayCount(historyRequestHeaderList_pagecountloop)
            }

        } catch (error: any) {
            /* ... handle error ... */
            const errorMessage = `Error (fetchhistoryrequestheaderlist) : ${error.message ?? `No error message`}`

            toast({
                variant: 'default',
                title: `ผิดพลาด ❌`,
                description: errorMessage
            })

        } finally {
            setLoading(false)
        }
    }

    const onclickPagination = async (page_no: number) => {
        try {
            setLoading(true)
            const response = await fetchhistoryrequestheaderlist({
                page_no,
                page_size
            })

            /* ... handle unauthorized ... */
            if (response.responseData.status === 403) {
                setOpenAuthDialog(true)
            }

            if (response.isError) {
                setHistoryRequestHeader(undefined)
                toast({
                    variant: 'default',
                    title: `ผิดพลาด ❌`,
                    description: `${response.responseData.message ?? `โหลดข้อมูลไม่สำเร็จ (no return error) ❌`}`
                })
                return;
            }

            if (response.responseData.status !== 200) {
                toast({
                    variant: 'default',
                    title: `ผิดพลาด ❌`,
                    description: `${response.responseData.message ?? `โหลดข้อมูลไม่สำเร็จ (no return error) ❌`}`
                })
                return;
            }

            if (response.responseData.data.data.length === 0) {
                setHistoryRequestHeader(undefined)
                return;
            }


            if (response.responseData.data.data.length > 0) {
                setHistoryRequestHeader(response.responseData.data);
                setHistoryRequestHeaderList_currentPage(response.responseData.data.currentpage)
                const historyRequestHeaderList_pagecountloop = Array.from({ length: response.responseData.data.pagecount })
                setHistoryRequestHeaderList_pageArrayCount(historyRequestHeaderList_pagecountloop)
            }

        } catch (error: any) {
            /* ... handle error ... */
            const errorMessage = `Error (fetchhistoryrequestheaderlist) : ${error.message ?? `No error message`}`

            toast({
                variant: 'default',
                title: `ผิดพลาด ❌`,
                description: errorMessage
            })

        } finally {
            setLoading(false)
        }
    }

    const historyRequestHeaderData = historyRequestHeaderList?.data ?? [];

    const onClickHistoryWorkFlow = (doc_id: string) => {
        window.open(`workflow-history/${doc_id}`)
    }

    return (
        <div className="flex flex-col items-center justify-center w-full">
            {!loading && historyRequestHeaderData.length > 0 ? (
                <>
                {/* ช่อง search สำหรับค้นหาประวัติ request */}
                <SearchHistoryRequestForm/>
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
                                    <TableHead>ประวัติการติดตาม</TableHead>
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
                                            {items.IS_APPROVED === true ?
                                                (items.STAGE_FLOW)?.toString() + `/${items.STAGE_LOA}`
                                                : ((items.STAGE_FLOW ?? 0) - 1).toString() + `/${items.STAGE_LOA}`
                                            }
                                        </TableCell>
                                        <TableCell className="text-right">{items.STAGE_FLOW}</TableCell>
                                        <TableCell>waiting</TableCell>
                                        <TableCell>
                                            <Button
                                                onClick={() => { onClickHistoryWorkFlow(items.DOC_ID) }}
                                            >
                                                ประวัติ
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                    <div className="mt-4">
                        <CustomPagination
                            data={historyRequestHeaderList}
                            currentPage={historyRequestHeaderList_currentPage}
                            pageArraycount={historyRequestHeaderList_pageArrayCount}
                            presetEllipsis={3}
                            onClickPrevious={onClickPreviousPagination_historyRequestHeaderList}
                            onClickNext={onClickNextPagination_historyRequestHeaderList}
                            onClickPage={onclickPagination}>
                        </CustomPagination>
                    </div>
                </>

            ) : (
                <>
                    {loading ?
                        <>
                            <p className="mb-5">loading...</p>
                            <BarLoader width={'50%'} />

                        </> : <EmptyCard title="ไม่มีประวัติรายการคำขอ" />}
                </>
            )}
            {/* Auth Dialog */}
            <AuthDialog isOpen={openAuthDialog} />
        </div>
    )
}

export default HistoryRequestHeader;