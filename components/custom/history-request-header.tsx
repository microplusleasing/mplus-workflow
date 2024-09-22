"use client"

import { IResFetchhistoryrequestheaderlist } from "@/interfaces/apis/fetchhistoryrequestheaderlist/i-res-fetchhistoryrequestheaderlist";
import { fetchhistoryrequestheaderlist } from "@/lib/mssql-service";
import { useEffect, useState } from "react";
import { BarLoader } from "react-spinners";
import EmptyCard from "@/components/custom/empty-card";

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
                <div></div>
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