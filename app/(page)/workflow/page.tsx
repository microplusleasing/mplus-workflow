"use client"

import EmptyCard from "@/components/custom/empty-card";
import HeaderBar from "@/components/custom/header-bar";
import { BaseDialog } from "@/components/dialog/base-dialog";
import { Button } from "@/components/ui/button";
import { Pencil2Icon, FileTextIcon } from "@radix-ui/react-icons";
import { useEffect, useRef, useState } from "react";
import RequestHeaderForm from "@/components/forms/form-request-other";

const WorkflowPage = () => {
    const [openDialogCreateHeader, setOpenDialogCreateHeader] = useState(false);

    const formRef = useRef<{ handleSubmitForm: () => void, isValid: boolean }>(null)
    const [isFormValid, setIsFormValid] = useState(false);

    useEffect(() => {

        if (formRef.current) {
            setIsFormValid(formRef.current.isValid);
        }
    }, []);

    const handleButtonClick = () => {
        if (formRef.current) {
            formRef.current.handleSubmitForm();
        }
    };

    const handleFormValidityChange = (isValid: boolean) => {
        setIsFormValid(isValid);
    };

    return (
        <div>
            <HeaderBar
                pagename="รายการคำขอทั่วไป"
                isHomePage={false}
            />
            <div className="flex items-start justify-start flex-row-reverse space-x-reverse space-x-4 mr-4 mt-4">
                <Button
                    className="bg-emerald-600 text-white hover:bg-emerald-500 hover:text-white"
                    variant={"outline"}>
                    <FileTextIcon className="mr-2 h-4 w-4" />
                    ประวัติรายการคำขอ
                </Button>
                <Button
                    className="bg-emerald-600 text-white hover:bg-emerald-500 hover:text-white"
                    variant={"outline"}
                    onClick={() => {
                        setOpenDialogCreateHeader(true);
                    }}>
                    <Pencil2Icon className="mr-2 h-4 w-4" />
                    สร้างคำขอ
                </Button>
            </div>
            <div className="flex flex-col items-center justify-center mt-4">
                <EmptyCard title="ไม่มีรายการคำขอ" />
            </div>
            {/* Dialog */}
            {/* Create Request Header */}
            <BaseDialog
                width="90%"
                isOpen={openDialogCreateHeader}
                setIsOpen={setOpenDialogCreateHeader}
                dialogTitle="สร้างคำขอ"
                dialogDescription=""
                footer={(
                    <Button
                        className="w-full"
                        onClick={handleButtonClick}
                        disabled={!isFormValid}
                    >สร้างคำขอ</Button>
                )}
            >
                <RequestHeaderForm ref={formRef} subject={[]} onFormvalidityChange={handleFormValidityChange} />

            </BaseDialog>
        </div>
    );
}

export default WorkflowPage;