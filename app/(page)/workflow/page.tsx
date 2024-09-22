"use client"

import { useEffect, useRef, useState } from "react";
import HeaderBar from "@/components/custom/header-bar";
import { BaseDialog } from "@/components/dialog/base-dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Pencil2Icon, FileTextIcon } from "@radix-ui/react-icons";
import RequestHeaderForm from "@/components/forms/form-request-other";
import { fetchrequestheaderlist } from "@/lib/mssql-service";
import { IResFetchrequestheaderlist } from "@/interfaces/apis/fetchrequestheaderlist/i-res-fetchrequestheaderlist";
import { BeatLoader } from "react-spinners";
import RequestHeaderList from "@/components/custom/request-header-list";
import HistoryRequestHeader from "@/components/custom/history-request-header";

const WorkflowPage = () => {
    const { toast } = useToast();

    /* ... for x_REQUEST_OTHER_HEADER ... */
    const [headerList, setHeaderList] = useState<IResFetchrequestheaderlist>({
        status: 0,
        message: '',
        data: []
    });
    const [loading, setLoading] = useState(true);

    const [loadingCreateHader, setLoadingCreateHeader] = useState(false);

    const [openDialogCreateHeader, setOpenDialogCreateHeader] = useState(false);

    const formRef = useRef<{ handleSubmitForm: () => void, isValid: boolean, createSuccess: boolean }>(null)
    const [isFormValid, setIsFormValid] = useState(false);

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
        const response = await fetchrequestheaderlist();
        // if ('err_message' in response) {
        //     console.log('Error:', response.err_message);
        //     setHeaderList({} as IResFetchrequestheaderlist);
        // } else {
        //     setHeaderList(response)
        // }
        // setLoading(false);

        if (response.isError) {
            setHeaderList({} as IResFetchrequestheaderlist)
        }

        setHeaderList(response.responseData)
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
                <RequestHeaderList
                    headerList={headerList}
                    loading={loading}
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
        </div >
    );
}

export default WorkflowPage;