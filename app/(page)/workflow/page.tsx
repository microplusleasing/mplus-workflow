"use client"

import { useEffect, useRef, useState } from "react";
import HeaderBar from "@/components/custom/header-bar";
import { BaseDialog } from "@/components/dialog/base-dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Pencil2Icon, FileTextIcon } from "@radix-ui/react-icons";
import RequestHeaderForm from "@/components/forms/form-request-other";
import { fetchowedrequestheaderlist, sendrequestheader } from "@/lib/mssql-service";
import { IResFetchowedrequestheaderlist } from "@/interfaces/apis/fetchowedrequestheaderlist/i-res-fetchowedrequestheaderlist";
import { BeatLoader } from "react-spinners";

import HistoryRequestHeader from "@/components/custom/history-request-header";
import OwedRequestHeaderList from "@/components/custom/owed-request-header-list";

const WorkflowPage = () => {
    const { toast } = useToast();

    /* ... for x_REQUEST_OTHER_HEADER ... */
    const [owedHeaderList, setOwedHeaderList] = useState<IResFetchowedrequestheaderlist>({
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

    useEffect(() => {

        setLoading(true);
        if (formRef.current) {
            setIsFormValid(formRef.current.isValid);
        }

        fetchData();

    }, []);

    const fetchData = async () => {
        const response = await fetchowedrequestheaderlist();

        if (response.isError) {
            setOwedHeaderList({} as IResFetchowedrequestheaderlist)
        }

        setOwedHeaderList(response.responseData)
        setLoading(false);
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

    /* ... confirm request header ... */
    const handleApiConfirmReqeustHader = async (doc_id: string) => {
        setLoadingDialog(true);
        if (doc_id) {
            const response = await sendrequestheader({ doc_id: doc_id })

            if (response.isError) {
                setLoading(false);
                toast({
                    title: 'เกิดข้อผิดพลาด ❌',
                    description: response.responseData.message,
                    duration: 5000
                });
                return;
            }

            await fetchData();
            setLoadingDialog(false);
            toast({
                title: 'ส่งคำขอสำเร็จ ✅',
                description: response.responseData.message,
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

    const handletoast = (message: string, description: React.ReactNode) => {
        toast({
            title: message,
            description: description,
            duration: 5000
        });
    }

    return (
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
                        ประวัติรายการคำขอ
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
            {/* HeaderList */}
            <div className="mt-7">
                <OwedRequestHeaderList
                    owedHeaderList={owedHeaderList}
                    loading={loading}
                    onConfirmRequestHeader={handleApiConfirmReqeustHader}
                    // ontoast={handletoast}
                />
            </div>

            {/* Dialog */}
            {/* Create Request Header */}
            <BaseDialog
                iswide={true}
                disableClickOutside={true}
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
                setIsOpen={setOpenDialogHistoryRequestHeader}
                dialogTitle="ประวัติรายการคำขอ"
                dialogDescription="">
                <HistoryRequestHeader pagesize={10} />
            </BaseDialog>
            {/* Loading Dialog */}
            <BaseDialog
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
    );
}

export default WorkflowPage;