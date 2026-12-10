"use client"

import * as z from "zod"
import { IResFetchhistoryrequestheaderlist, IResFetchhistoryrequestheaderlistData } from "@/interfaces/apis/workflow/fetchhistoryrequestheaderlist/i-res-fetchhistoryrequestheaderlist";
import { fetchhistoryrequestheaderlist, fetchsubjectmaster } from "@/lib/workflow-service";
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
import { SearchRequestHistorySchema } from "@/schemas";
import { X_SUBJECT_LOA } from "@prisma/client";
import { format } from "date-fns";
// import { Calendar22 } from "@/components/forms/form-search-history-request";

type FetchHistoryParams = {
    page_no: number
    page_size: number
    create_date_field?: string
    request_type_list_field?: string
    request_no_field?: string | null
}

type SearchFormValues = z.infer<typeof SearchRequestHistorySchema>

type HistorySearchApiParams = {
    create_date_field?: string
    request_type_list_field?: string
    request_no_field?: string | null
}

const HistoryRequestHeader = () => {
    /* Auth Dialog */
    const [openAuthDialog, setOpenAuthDialog] = useState(false);

    const { toast } = useToast()

    const [historyRequestHeaderList, setHistoryRequestHeader] = useState<IResFetchhistoryrequestheaderlistData | undefined>(undefined);
    const [subjectMaster, setSubjectMaster] = useState<X_SUBJECT_LOA[]>([]);
    const [loading, setLoading] = useState(true);

    /* ... pagination state ... */
    const page_size = 5
    const [historyRequestHeaderList_currentPage, setHistoryRequestHeaderList_currentPage] = useState(1)
    const [historyRequestHeaderList_pageArrayCount, setHistoryRequestHeaderList_pageArrayCount] = useState<[] | unknown[]>([])

    /* ... filter ... */
    const [searchParams, setSearchParams] = useState<z.infer<typeof SearchRequestHistorySchema>>()
    const buildApiParams = (): HistorySearchApiParams => {
        if (!searchParams) return {}

        return mapSearchParamsToApiPayload(searchParams)
    }

    useEffect(() => {
        fetchdata(1);
    }, [])

    useEffect(() => {

    }, [historyRequestHeaderList, historyRequestHeaderList_currentPage, historyRequestHeaderList_pageArrayCount])

    const fetchdata = async (
        page_no: number,
        params?: Omit<FetchHistoryParams, 'page_no' | 'page_size'>
    ) => {

        setLoading(true)
        try {

            const responseResult = await Promise.all([
                fetchhistoryrequestheaderlist({
                    page_no,
                    page_size,
                    ...params,
                }),
                fetchsubjectmaster()
            ])
            const historyRes = responseResult[0]
            const subjectRes = responseResult[1]

            /* ---------- AUTH ---------- */
            if (
                historyRes.responseData.status === 403 ||
                subjectRes.responseData.status === 403
            ) {
                setOpenAuthDialog(true)
                return
            }

            /* ---------- ERROR ---------- */
            if (historyRes.isError || subjectRes.isError) {
                toast({
                    variant: 'default',
                    title: 'ผิดพลาด ❌',
                    description: 'โหลดข้อมูลไม่สำเร็จ',
                })
                return
            }

            /* ---------- SUBJECT MASTER ---------- */
            const subjectList = subjectRes.responseData.data ?? []
            setSubjectMaster(subjectList)

            /* ---------- HISTORY LIST ---------- */
            const historyData = historyRes.responseData.data

            if (!historyData || historyData.data.length === 0) {
                setHistoryRequestHeader(undefined)
                setHistoryRequestHeaderList_currentPage(1)
                setHistoryRequestHeaderList_pageArrayCount([])
                return
            }

            setHistoryRequestHeader(historyData)
            setHistoryRequestHeaderList_currentPage(historyData.currentpage)

            setHistoryRequestHeaderList_pageArrayCount(
                Array.from({ length: historyData.pagecount })
            )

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
                page_size,
                ...buildApiParams(),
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
                page_size,
                ...buildApiParams(),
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
                page_size,
                ...buildApiParams(),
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

    const mapSearchParamsToApiPayload = (
        params: SearchFormValues
    ): HistorySearchApiParams => {
        return {
            create_date_field: params.create_date_field
                ? format(params.create_date_field, 'yyyy-MM-dd')
                : undefined,
            request_type_list_field: params.request_type_list_field,
            request_no_field: params.request_no_field,
        }
    }

    const clearSearch = async () => {
        setSearchParams(undefined)
        await fetchdata(1) // 👈 no add-on params
    }

    const fetchHistory = async (
        params: z.infer<typeof SearchRequestHistorySchema>
    ) => {
        setSearchParams(params)
        const apiParams = mapSearchParamsToApiPayload(params)
        await fetchdata(1, apiParams)
    }

    return (
        <div>
            {/* ช่อง search สำหรับค้นหาประวัติ request */}
            <div className="mt-2 mb-4 flex flex-col item-start justify-start">
                <SearchHistoryRequestForm
                    subject={subjectMaster}
                    onsearch={fetchHistory}
                    onclear={clearSearch}
                />
            </div>
            <div className="flex flex-col items-center justify-center w-full">
                {!loading && historyRequestHeaderData.length > 0 ? (
                    <>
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
                                        <TableHead>สถานะ</TableHead>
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
                                            {/* <TableCell>waiting</TableCell> */}
                                            <TableCell className="text-center">
                                            {Number(items.STAGE_LOA ?? 0) -
                                                (items.IS_APPROVED === true
                                                ? Number(items.STAGE_FLOW ?? 0)
                                                : Number(items.STAGE_FLOW ?? 0) - 1) === 0
                                                ? "Success"
                                                : "Waiting"}
                                            </TableCell>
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
        </div>
    )
}

export default HistoryRequestHeader;