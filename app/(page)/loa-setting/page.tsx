"use client"

import HeaderBar from "@/components/custom/header-bar";
import { useEffect, useRef, useState } from "react";
import { fetchloasubjectlist } from "@/lib/setting-loa-service";
import { X_SUBJECT_LOA, X_SUBJECT_LOA_LIST } from "@prisma/client";
import { LoaSubjectTable } from "@/components/custom/loa-setting/loa-subject-table";
import { IOracleUser } from "@/lib/oracle-mapping";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Pencil2Icon, ListBulletIcon } from "@radix-ui/react-icons";
import { BaseDialog } from "@/components/dialog/base-dialog";
import { BeatLoader } from "react-spinners";
import CreateLoaSubject from "@/components/forms/form-create-loa-subject";

const LoaSettingPage = () => {

    const { toast } = useToast();
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | undefined>(undefined);
    const [loasubjectlist, setLoasubjectlist] = useState<(X_SUBJECT_LOA & { X_SUBJECT_LOA_LIST: (X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[] })[]>([]);
    const [editState, setEditState] = useState<boolean[]>([]);

    /* ... create Loa list ... */
    const [loadingCreateLoa, setLoadingCreateLoa] = useState(false);
    const formRef = useRef<{ handleSubmitForm: () => void, isValid: boolean, createSuccess: boolean }>(null)
    const [isFormValid, setIsFormValid] = useState(false);


    useEffect(() => {
        fetchData();
    }, [])

    const fetchData = async () => {
        try {
            const res = await fetchloasubjectlist({});
            if (res.isError) {
                setError(res.responseData.message)
                return;
            }

            if (res.responseData.status !== 200) {
                setError(res.responseData.message);
                return;
            }

            if (res.responseData.data.length === 0) {
                setError(res.responseData.message);
                return;
            }

            if (res.responseData.data.length > 0) {
                console.log(res.responseData.data);
                setLoasubjectlist(res.responseData.data);
            }
            setEditState(new Array(res.responseData.data.length).fill(false));
            setSuccess(true);
        } catch (e: any) {
            // handle error
        }
    }

    const handleOnCLickEditLoa = async (index: number) => {
        setEditState((prev) =>
            prev.map((editState, i) => (i === index ? !editState : editState)))
    }

    const handleCancleEdit = async (close: boolean, status: 'close' | 'error' | 'success', message: string, index: number) => {
        if (close) {
            setEditState((prev) =>
                prev.map((editState, i) => (i === index ? !editState : editState)))
        }

        if (close) {
            if (status === 'success') {
                await fetchData();
                toast({
                    title: 'แก้ไขข้อมูลสำเร็จ ✅',
                    description: `${message ?? 'อัพเดทข้อมูลสำเร็จ'}`,
                    duration: 5000
                })
            }
        }
    }

    /* ... callback create LOA dialog ... */
    const handleCreateLoaButtonClick = () => {
        if (formRef.current) {
            formRef.current.handleSubmitForm();
        }
    }


    return (
        <div className="flex flex-col items-center justify-center w-full">
            <HeaderBar
                pagename="ตั้งค่า LOA"
                isHomePage={false}
            />
            <div className="mt-5" />

            {/* ปุ่มเพื่มรายการคำขอ */}
            <div className="flex flex-col space-x-4 mt-4 mb-4">
                <Button
                    size="lg"
                    onClick={() => {
                        setLoadingCreateLoa(true)
                    }}
                >
                    <ListBulletIcon className="h-4 w-4 mr-3" />
                    เพื่มรายการคำขอ
                </Button>
            </div>


            {success && loasubjectlist.map((item, i) => (
                <div key={i} className="flex flex-col items-center justify-center w-full">
                    <div className="flex flex-row justify-between w-[90%]">
                        <p className="text-lg w-[90%] text-left">
                            {item.SUBJECT_NAME}
                        </p>
                        {!editState[i] && (
                            <Button
                                size="lg"
                                onClick={() => {
                                    handleOnCLickEditLoa(i)
                                }}
                            >
                                <Pencil2Icon className="h-4 w-4 mr-2" />
                                แก้ไข
                            </Button>
                        )}
                    </div>

                    {/* แสดงรายการ LOA ใน list ของ X_SUBJECT_LOA_LIST {item.SUBJECT_NAME} */}
                    <div className="flex flex-col items-center justify-center w-[90%]">

                        <LoaSubjectTable
                            data={item.X_SUBJECT_LOA_LIST}
                            subject_id={item.SUBJECT_ID}
                            index={i}
                            isEdit={editState[i]}
                            cancleEdit={handleCancleEdit}
                        />
                    </div>
                </div>
            ))}
            {/* Dialog */}
            {/* Dialog สร้างรายการหัวข้อคำขอ */}
            <BaseDialog
                iswide={true}
                disableClickOutside={true}
                disableCloseButton={false}
                isOpen={loadingCreateLoa}
                setIsOpen={setLoadingCreateLoa}
                dialogTitle="สร้างหัวข้อคำขอ"
                dialogDescription=""
                footer={(
                    <>
                        <div className="flex flex-col w-full">
                            {/* loading */}
                            {loadingCreateLoa && (
                                <div className="flex flex-col justify-center items-center space-y-3 mb-5">
                                    <p>
                                        กรุณารอซักครู่ ...
                                    </p>
                                    <BeatLoader />
                                </div>
                            )}
                            <Button
                                className="w-full"
                                onClick={handleCreateLoaButtonClick}
                                disabled={!isFormValid || loadingCreateLoa}
                            >
                                สร้างคำขอ
                            </Button>
                        </div>
                    </>
                )}
            >
                    <CreateLoaSubject/>
            </BaseDialog>
        </div>
    );
}

export default LoaSettingPage;