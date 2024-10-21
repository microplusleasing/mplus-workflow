"use client"

import HeaderBar from "@/components/custom/header-bar";
import OwnedHistoryRequestOtherHeaderList from "@/components/custom/request-other-header/owned-history-request-other-header/owned-history-request-other-header-list";
import { AuthDialog } from "@/components/dialog/auth-dialog";
import { PermissionDialog } from "@/components/dialog/permission-dialog";
import { IResFetchownedhistoryrequestheaderlist } from "@/interfaces/apis/workflow-history/fetchownedhistoryrequestheaderlist/i-res-fetchownedhistoryrequestheaderlist";
import { fetchownedhistoryrequestheaderlist } from "@/lib/workflow-service";
import { X_REQUEST_OTHER_HEADER } from "@prisma/client";
import { useEffect, useState } from "react";

const WorkFlowHistoryPage = ({ params }: { params: { requestid: string } }) => {

    /*... auth dialog ... */
    const [openAuthDialog, setOpenAuthDialog] = useState<boolean>(false)
    /* ... permission dialog ... */
    const [openPermissionDialog, setOpenPermissionDialog] = useState<boolean>(false)

    const [loading, setLoading] = useState(true);
    const [ownedHistoryRequest, setOwnedHisotryRequest] = useState<IResFetchownedhistoryrequestheaderlist>({
        status: 0,
        message: '',
        data: {} as (X_REQUEST_OTHER_HEADER & {
            X_SUBJECT_LOA: {
                SUBJECT_NAME: string;
            }
        })
    })

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        setLoading(true)
        const response = await fetchownedhistoryrequestheaderlist({ doc_id: params.requestid })
        setLoading(false)
        /* ... check authorized ... */
        if (response.responseData.status === 403 || response.responseData.status === 403) {
            setOpenAuthDialog(true)
        }

        /* ... check permission ... */
        if (response.responseData.status === 401 || response.responseData.status === 401) {
            setOpenPermissionDialog(true)
        }

        if (response.isError) {
            /* ... handle error ... */
            console.log(`error header fetch data`)
            setOwnedHisotryRequest({} as IResFetchownedhistoryrequestheaderlist)
        }

        setOwnedHisotryRequest(response.responseData)
    }

    return (
        <div>
            <HeaderBar
                pagename="ประวัติรายการคำขอ"
                isHomePage={false}
            />
            <OwnedHistoryRequestOtherHeaderList
                doc_id={params.requestid}
            ></OwnedHistoryRequestOtherHeaderList>

            {/* Auth Dialog */}
            <AuthDialog isOpen={openAuthDialog} />
            {/* Permission Dialog */}
            <PermissionDialog isOpen={openPermissionDialog} />
        </div>
    );

}
export default WorkFlowHistoryPage;