"use client"

import { useEffect, useRef, useState } from "react";
import HeaderBar from "@/components/custom/header-bar";
import { BaseDialog } from "@/components/dialog/base-dialog";
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs"
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Pencil2Icon, FileTextIcon } from "@radix-ui/react-icons";

import { forkJoin } from 'rxjs';
import { from } from 'rxjs';
import { map } from 'rxjs/operators';

import RequestHeaderForm from "@/components/forms/form-request-other";
import { canclerequestheader, fetchapproverequestheaderlist, fetchownedrequestheaderlist, sendapproverequestheader, sendrequestheader, sendreworkrequestheaderlist } from "@/lib/workflow-service";
import { IResFetchownedrequestheaderlist } from "@/interfaces/apis/workflow/fetchownedrequestheaderlist/i-res-fetchownedrequestheaderlist";
import { BarLoader, BeatLoader } from "react-spinners";

import HistoryRequestHeader from "@/components/custom/request-other-header/history-request-other-header/history-request-header";
import OwnedRequestHeaderList from "@/components/custom/request-other-header/owned-request-other-header/owned-request-header-list";
import { IResFetchapproverequestheaderlist } from "@/interfaces/apis/workflow/fetchapproverequestheaderlist/i-res-fetchapproverequestheaderlist";
import ApproveRequestHeaderList from "@/components/custom/request-other-header/approve-reqeuest-other-header/approve-request-header-list";
import { AuthDialog } from "@/components/dialog/auth-dialog";
import { checkoraclepermissionmenuid } from "@/lib/setting-loa-service";
import { PermissionDialog } from "@/components/dialog/permission-dialog";

const WorkflowPage = () => {
    /* ... auth Dialog ... */
    const [openAuthDialog, setOpenAuthDialog] = useState(false);

    /* ... permission dialog ... */
    const [openPermissionDialog, setOpenPermissionDialog] = useState<boolean>(false)

    const { toast } = useToast();
    /* ... for x_REQUEST_OTHER_HEADER ... */
    const [ownedHeaderList, setOwnedHeaderList] = useState<IResFetchownedrequestheaderlist>({
        status: 0,
        message: '',
        data: []
    });
    const [loading, setLoading] = useState(true);

    const [loadingCreateHader, setLoadingCreateHeader] = useState(false);

    const [openDialogCreateHeader, setOpenDialogCreateHeader] = useState(false);

    const formRef = useRef<{ handleSubmitForm: () => void, isValid: boolean, createSuccess: boolean }>(null)
    const [isFormValid, setIsFormValid] = useState(false);

    /*... loading dialog ... */
    const [loadingDialog, setLoadingDialog] = useState(false);

    /* ... history request header dialog ... */
    const [openDialogHistoryRequestHeader, setOpenDialogHistoryRequestHeader] = useState(false);

    /* .... approve request header .... */
    const [approvedHeaderList, setApprovedHeaderList] = useState<IResFetchapproverequestheaderlist>({
        status: 0,
        message: '',
        data: []
    });

    useEffect(() => {

        setLoading(true);
        if (formRef.current) {
            setIsFormValid(formRef.current.isValid);
        }

        fetchData();

    }, []);

    const fetchData = async () => {

        forkJoin([
            checkoraclepermissionmenuid({ menuid: process.env.PERM_WORKFLOW_ID ?? '9101' }),
            fetchownedrequestheaderlist(),
            fetchapproverequestheaderlist()
        ]).subscribe({
            next: (response) => {

                const [res_permission, owned, approve] = response;

                /* ... permission ... */

                if (res_permission.isError) {
                    setOpenPermissionDialog(true)
                    return;
                }

                if (res_permission.responseData.status !== 200) {
                    setOpenPermissionDialog(true)
                    return;
                }

                if (res_permission.responseData.data.au_open !== 'Y') {
                    setOpenPermissionDialog(true)
                    return;
                }

                if (owned.responseData.status === 403 || approve.responseData.status === 403) {
                    setOpenAuthDialog(true)
                }

                if (owned.isError) {
                    setOwnedHeaderList({} as IResFetchownedrequestheaderlist)
                }

                if (approve.isError) {
                    setApprovedHeaderList({} as IResFetchapproverequestheaderlist)
                }

                setOwnedHeaderList(owned.responseData)
                setApprovedHeaderList(approve.responseData)
                setLoading(false)

            }, error: (error) => {

            }, complete: () => {

            }
        })
    }

    const handleButtonClick = () => {
        if (formRef.current) {
            formRef.current.handleSubmitForm();
        }
    };

    const handleFormValidityChange = (isValid: boolean) => {
        setIsFormValid(isValid);
    };

    const handleFormCreateSuccess = (success: boolean, successMessage: string) => {
        setOpenDialogCreateHeader(false)
        toast({
            title: 'สำเร็จ ✅',
            description: successMessage,
            duration: 7000
        });

        fetchData();
    }

    const handleLoadingCreateHeader = (loading: boolean) => {
        setLoadingCreateHeader(loading)
    }

    /* ... confirm send request header ... */
    const handleApiConfirmReqeustHader = async (doc_id: string) => {
        setLoadingDialog(true);
        if (doc_id) {
            const response = await sendrequestheader({ doc_id: doc_id })

            if (response.responseData.status === 403) {
                setOpenAuthDialog(true)
            }

            if (response.isError) {
                setLoadingDialog(false);
                toast({
                    title: 'เกิดข้อผิดพลาด ❌',
                    description: response.responseData.message,
                    duration: 5000
                });
                return;
            }

            setLoadingDialog(false);
            toast({
                title: 'ส่งคำขอสำเร็จ ✅',
                description: response.responseData.data.message,
                duration: 5000
            })

            fetchData();

        } else {
            setLoadingDialog(false);
            toast({
                title: 'เกิดข้อผิดพลาด ❌',
                description: 'ไม่สามารถยืนยันคำขอได้ (DOC_ID is empty)',
                duration: 5000
            });
        }
    }

    /* ... cancle request header ... */
    const handleApiCancleReqeustHader = async (doc_id: string) => {
        console.log(`trigger on page.tsx with doc_id : ${doc_id}`)
        setLoadingDialog(true)
        if (doc_id) {

            const response = await canclerequestheader({doc_id: doc_id})

            if (response.responseData.status === 403) {
                setOpenAuthDialog(true)
            }

            if (response.isError) {
                setLoadingDialog(false)
                toast({
                    title: `เกิดข้อผิดพลาด ❌`,
                    description: response.responseData.message ? response.responseData.message : `No error message`,
                    duration: 5000
                });
            }

            if (!response.isError) {
                setLoadingDialog(false)
                toast({
                    title: `ยกเลิกรายการคำขอสำเร็จ ! ✅`,
                    description: response.responseData.message ? response.responseData.message : `No error message`,
                    duration: 5000
                });
                
                fetchData();
            }

        } else {
            setLoadingDialog(false);
            toast({
                title: `เกิดข้อผิดพลาด ❌`,
                description: `ไม่สามารถยกเลิกคำขอได้`,
                duration: 5000
            })
        }
    }

    /* ... confirm approve request header ... */
    const handleApiConfirmApproveReqeustHader = async (doc_id: string) => {
        setLoadingDialog(true);
        if (doc_id) {
            const response = await sendapproverequestheader({ doc_id: doc_id })

            if (response.responseData.status === 403) {
                setOpenAuthDialog(true)
            }

            if (response.isError) {
                setLoadingDialog(false);
                toast({
                    title: 'เกิดข้อผิดพลาด ❌',
                    description: response.responseData.message,
                    duration: 5000
                });
                return;
            }

            await fetchData()

            setLoadingDialog(false);
            toast({
                title: 'อนุมัติคำขอสำเร็จ ✅',
                description: response.responseData.data.message,
                duration: 5000
            })
        } else {
            setLoadingDialog(false);
            toast({
                title: 'เกิดข้อผิดพลาด ❌',
                description: 'ไม่สามารถยืนยันคำขอได้ (DOC_ID is empty)',
                duration: 5000
            });
        }
    }

    /* ... confirm rework request header ... */
    const handleApiConfirmReworkReqeustHader = async (doc_id: string) => {
        setLoadingDialog(true);
        if (doc_id) {
            const response = await sendreworkrequestheaderlist({ doc_id: doc_id })

            if (response.responseData.status === 403) {
                setOpenAuthDialog(true)
            }

            if (response.isError) {
                setLoadingDialog(false);
                toast({
                    title: 'เกิดข้อผิดพลาด ❌',
                    description: response.responseData.message,
                    duration: 5000
                });
                return;
            }

            await fetchData()

            setLoadingDialog(false);
            toast({
                title: 'Rework คำขอสำเร็จ ✅',
                description: response.responseData.data.message,
                duration: 5000
            })
        } else {
            setLoadingDialog(false);
            toast({
                title: 'เกิดข้อผิดพลาด ❌',
                description: 'ไม่สามารถยืนยันคำขอได้ (DOC_ID is empty)',
                duration: 5000
            });
        }
    }

    return (
        <>
            <div>
                <HeaderBar
                    pagename="รายการคำขอทั่วไป"
                    isHomePage={false}
                />
                {!loading && (
                    <div className="flex items-start justify-start flex-row-reverse space-x-reverse space-x-4 mr-4 mt-4">
                        <Button
                            type="button"
                            className="bg-emerald-600 text-white hover:bg-emerald-500 hover:text-white"
                            variant={"outline"}
                            disabled={loading}
                            onClick={() => {
                                setOpenDialogHistoryRequestHeader(true)
                            }}
                        >
                            <FileTextIcon className="mr-2 h-4 w-4" />
                            ประวัติรายการคำขอ/อนุมัติ
                        </Button>
                        <Button
                            type="button"
                            className="bg-emerald-600 text-white hover:bg-emerald-500 hover:text-white"
                            variant={"outline"}
                            disabled={loading}
                            onClick={() => {
                                setOpenDialogCreateHeader(true);
                            }}>
                            <Pencil2Icon className="mr-2 h-4 w-4" />
                            สร้างคำขอ
                        </Button>
                    </div>
                )}
                {/* Owned HeaderList & Approve HeaderList*/}
                <div className="mt-7">
                    {/* Add Tab material */}
                    {!loading ? (
                        <Tabs defaultValue="owned" className="w-full">
                            <TabsList className="grid w-[400px] grid-cols-2 mx-auto">
                                <TabsTrigger value="owned">รายการคำขอ</TabsTrigger>
                                <TabsTrigger value="approve">รายการคำขอรออนุมัติ</TabsTrigger>
                            </TabsList>
                            <TabsContent value="owned">
                                {/* รายการคำขอของคุณ */}
                                <OwnedRequestHeaderList
                                    ownedHeaderList={ownedHeaderList}
                                    loading={loading}
                                    onConfirmRequestHeader={handleApiConfirmReqeustHader}
                                    onCancleRequestHeader={handleApiCancleReqeustHader}
                                />
                            </TabsContent>
                            <TabsContent value="approve">
                                {/* รายการคำขอรออนุมัติ */}
                                <ApproveRequestHeaderList
                                    approveHeaderList={approvedHeaderList}
                                    loading={loading}
                                    onConfirmApproveRequestHeader={handleApiConfirmApproveReqeustHader}
                                    onConfirmReworkRequestHeader={handleApiConfirmReworkReqeustHader}
                                />
                            </TabsContent>
                        </Tabs>
                    ) : (
                        <>
                            <div className="flex flex-col items-center justify-center w-full">
                                <p className="mb-5">loading...</p>
                                <BarLoader width={'50%'} />
                            </div>
                        </>
                    )}

                </div>

                {/* Dialog */}
                {/* Create Request Header */}
                <BaseDialog
                    iswide={true}
                    disableClickOutside={true}
                    disableCloseButton={loadingCreateHader}
                    isOpen={openDialogCreateHeader}
                    setIsOpen={setOpenDialogCreateHeader}
                    dialogTitle="สร้างคำขอ"
                    dialogDescription=""
                    footer={(
                        <>
                            <div className="flex flex-col w-full">
                                {/* loading */}
                                {loadingCreateHader && (
                                    <div className="flex flex-col justify-center items-center space-y-3 mb-5">
                                        <p>
                                            กรุณารอซักครู่ ...
                                        </p>
                                        <BeatLoader />
                                    </div>
                                )}
                                <Button
                                    className="w-full"
                                    onClick={handleButtonClick}
                                    disabled={!isFormValid || loadingCreateHader}
                                >
                                    สร้างคำขอ
                                </Button>
                            </div>
                        </>
                    )}
                >
                    <RequestHeaderForm
                        ref={formRef} subject={[]}
                        onFormvalidityChange={handleFormValidityChange}
                        onFormCreateSuccess={handleFormCreateSuccess}
                        onLoading={handleLoadingCreateHeader}
                    />
                </BaseDialog>
                {/* history request header */}
                <BaseDialog
                    iswide={true}
                    isOpen={openDialogHistoryRequestHeader}
                    disableCloseButton={true}
                    setIsOpen={setOpenDialogHistoryRequestHeader}
                    dialogTitle="ประวัติรายการคำขอ"
                    dialogDescription="">

                    <HistoryRequestHeader />

                </BaseDialog>
                {/* Loading Dialog */}
                <BaseDialog
                    disableClickOutside={true}
                    disableCloseButton={true}
                    dialogTitle="กรุณารอสักครู่"
                    dialogDescription=""
                    isOpen={loadingDialog}
                    setIsOpen={() => false}
                >
                    <div className="flex items-center justify-center h-[120px]">
                        <BeatLoader />
                    </div>
                </BaseDialog>
            </div >
            {/* Auth Dialog */}
            <AuthDialog isOpen={openAuthDialog}></AuthDialog>
            {/* Permission Dialog */}
            <PermissionDialog isOpen={openPermissionDialog} />
        </>
    );
}

export default WorkflowPage;

