"use client"

import { useEffect, useRef, useState } from "react";
import { forkJoin } from "rxjs";
import EmptyCard from "@/components/custom/empty-card";
import HeaderBar from "@/components/custom/header-bar";
import { BaseDialog } from "@/components/dialog/base-dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Pencil2Icon, FileTextIcon } from "@radix-ui/react-icons";
import RequestHeaderForm from "@/components/forms/form-request-other";
import { fetchrequestotherheaderlist } from "@/lib/mssql-service";
import { IResFetchrequestotherheaderlist } from "@/interfaces/apis/fetchrequestotherheaderlist/i-res-fetchrequestotherheaderlist";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrashIcon, PaperPlaneIcon } from "@radix-ui/react-icons";
import { formatDate } from "@/lib/date";
import { BarLoader, BeatLoader } from "react-spinners";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import Timeline from "@/components/custom/timeline";

const WorkflowPage = () => {
    const { toast } = useToast();

    /* ... for x_REQUEST_OTHER_HEADER ... */
    const [headerList, setHeaderList] = useState<IResFetchrequestotherheaderlist>({
        status: 0,
        message: '',
        data: []
    });
    const [loading, setLoading] = useState(true);

    const [loadingCreateHader, setLoadingCreateHeader] = useState(false);

    const [openDialogCreateHeader, setOpenDialogCreateHeader] = useState(false);

    const formRef = useRef<{ handleSubmitForm: () => void, isValid: boolean, createSuccess: boolean }>(null)
    const [isFormValid, setIsFormValid] = useState(false);

    useEffect(() => {

        setLoading(true);
        if (formRef.current) {
            setIsFormValid(formRef.current.isValid);
        }

        fetchData();

    }, []);

    const fetchData = async () => {
        const response = await fetchrequestotherheaderlist({});
        if ('err_message' in response) {
            console.log('Error:', response.err_message);
            setHeaderList({} as IResFetchrequestotherheaderlist);
        } else {
            setHeaderList(response)
        }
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
            <div className="flex items-start justify-start flex-row-reverse space-x-reverse space-x-4 mr-4 mt-4">
                <Button
                    className="bg-emerald-600 text-white hover:bg-emerald-500 hover:text-white"
                    variant={"outline"}
                    disabled={loading}
                >
                    <FileTextIcon className="mr-2 h-4 w-4" />
                    ประวัติรายการคำขอ
                </Button>
                <Button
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
            {/* loading */}
            {loading && (
                <div className="flex flex-col items-center justify-center w-full space-y-4 mt-7">
                    <p>loading...</p>
                    <BarLoader width={'50%'} />
                </div>
            )}
            {/* HeaderList */}
            {(headerList.data.length !== 0 && !loading) && (
                <div className="flex flex-col items-center justify-center w-full">
                    {headerList.data.map((header, i) => (
                        <Card className="w-[95%] mt-5" key={i}>
                            <CardHeader>
                                <div className="flex flex-row justify-between">
                                    <CardTitle className="text-xl">
                                        {/* header */}
                                        {header.DOC_NO}
                                    </CardTitle>
                                    <CardTitle>
                                        {/* button */}
                                        <div className="flex flex-row-reverse space-x-reverse space-x-4">
                                            {/* ปุ่มยกเลิก / Rework */}
                                            <Button
                                                className="bg-rose-600 text-white hover:bg-rose-500 hover:text-white"
                                            >
                                                <TrashIcon className="h-4 w-4" />
                                                &nbsp;ยกเลิก
                                            </Button>
                                            {/* ปุ่มส่งคำขอ / Approve */}
                                            <Button
                                                className="bg-cyan-600 text-white hover:bg-cyan-500 hover:text-white"
                                            >
                                                <PaperPlaneIcon className="h-4 w-4" />
                                                &nbsp;ส่งคำขอ
                                            </Button>
                                        </div>
                                    </CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent>
                                {/* Detail */}
                                <div className="sm: space-y-3  md:space-y-0 md:flex md:flex-row md:justify-between">
                                    <div>
                                        <p>วันที่สร้างรายการ : {header.CREATED_TIME ? formatDate(header.CREATED_TIME) : '-'}</p>
                                    </div>
                                    <div className="text-left">
                                        <p>ประเภทคำขอ : {header.X_SUBJECT_LOA.SUBJECT_NAME}</p>
                                    </div>
                                    <div>
                                        <p>
                                            Stage flow : {header.STAGE_LOA}
                                        </p>
                                    </div>
                                </div>
                                {/* Button ดูรายละเอียด*/}
                                <div className="flex flex-row mt-5">

                                    <Accordion type="single" collapsible className="w-full">
                                        <AccordionItem value="item-1">
                                            <AccordionTrigger>
                                                <Button>
                                                    <FileTextIcon className="h-4 w-4" />
                                                    &nbsp;ดูรายละเอียด
                                                </Button>
                                            </AccordionTrigger>
                                            <AccordionContent>
                                                <div className="ml-4">
                                                    <Timeline />
                                                </div>
                                            </AccordionContent>
                                        </AccordionItem>
                                    </Accordion>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )
            }
            {/* no header record */}
            {
                (headerList.data.length === 0 && !loading) && (
                    <div className="flex flex-col items-center justify-center mt-4">
                        <EmptyCard title="ไม่มีรายการคำขอ" />
                    </div>
                )
            }
            {/* Dialog */}
            {/* Create Request Header */}
            <BaseDialog
                width="80%"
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
                            >สร้างคำขอ</Button>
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
        </div >
    );
}

export default WorkflowPage;