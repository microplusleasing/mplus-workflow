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
import { BarLoader, BeatLoader } from "react-spinners";
import CreateLoaSubjectForm from "@/components/forms/form-create-loa-subject";
import { AuthDialog } from "@/components/dialog/auth-dialog";

const LoaSettingPage = () => {

    const { toast } = useToast();
    /* ... auth Dialog ... */
    const [openAuthDialog, setOpenAuthDialog] = useState(false);

    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | undefined>(undefined);
    const [loasubjectlist, setLoasubjectlist] = useState<(X_SUBJECT_LOA & { X_SUBJECT_LOA_LIST: (X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[] })[]>([]);
    const [editState, setEditState] = useState<boolean[]>([]);
    const [loading, setLoading] = useState<boolean>(false)

    /* ... create Loa list ... */
    const [loadingCreateLoa, setLoadingCreateLoa] = useState(false);
    const [openDialogCreateSubjectLoa, setOpenDialogCreateSubjectLoa] = useState(false);
    const formRef = useRef<{ handleSubmitForm: () => void, isValid: boolean, createSuccess: boolean }>(null)
    const [isFormValid, setIsFormValid] = useState(false);

    useEffect(() => {
        setLoading(true);
        if (formRef.current) {
            setIsFormValid(formRef.current.isValid);
        }

        fetchData();
    }, [])

    const fetchData = async () => {
        setLoading(true)
        try {
            const res = await fetchloasubjectlist({});

            if (res.responseData.status === 403) {
                setOpenAuthDialog(true)
            }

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
        } finally {
            setLoading(false)
        }
    }

    const handleOnCLickEditLoa = async (index: number) => {
        setEditState((prev) =>
            prev.map((editState, i) => (i === index ? !editState : editState)))
    }

    const handleCancleEdit = async (
        close: boolean,
        status: 'close' | 'error' | 'success',
        resultUpdate: (X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[] | null,
        message: string,
        index: number
    ) => {

        console.log(`ja er`)
        if (close) {
            setEditState((prev) =>
                prev.map((editState, i) => (i === index ? !editState : editState)))
        }

        if (close) {
            if (status === 'error') {
                toast({
                    title: `ผิดพลาด ❌`,
                    description: `${message ?? `แก้ไขข้อมูลไม่สำเร็จ !`}`,
                    duration: 4000
                })
            }

            if (status === 'success') {
                await fetchData();
                toast({
                    title: 'แก้ไขข้อมูลสำเร็จ ✅',
                    description: `${message ?? 'อัพเดทข้อมูลสำเร็จ'}`,
                    duration: 4000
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


    /* ... create subject loa list ... */
    const handleFormValidityChange = (isValid: boolean) => {
        setIsFormValid(isValid);
    };

    const handleFormCreateSubjectLoaSuccess = (success: boolean, successMessage: string) => {
        setOpenDialogCreateSubjectLoa(false)
        toast({
            title: 'สร้างรายการหัวข้อคำขอสำเร็จ ! ✅',
            description: successMessage,
            duration: 7000
        });

        fetchData();
    }

    const handleLoadingCreateSubjectLoaList = (loading: boolean) => {
        setLoadingCreateLoa(loading)
    }

    return (
        <>
            <div className="flex flex-col items-center justify-center w-full">
                <HeaderBar
                    pagename="ตั้งค่า LOA"
                    isHomePage={false}
                />
                <div className="mt-5" />

                {/* loading */}
                {loading && (
                    <>
                        <div className="flex flex-col items-center justify-center w-full">
                            <p className="mb-5">loading...</p>
                            <BarLoader width={'50%'} />
                        </div>
                    </>
                )}

                {/* ปุ่มเพิ่มรายการคำขอ */}
                {success && (
                    <div className="flex flex-col space-x-4 mt-4 mb-4">
                        <Button
                            size="lg"
                            onClick={() => {
                                setOpenDialogCreateSubjectLoa(true)
                            }}
                        >
                            <ListBulletIcon className="h-4 w-4 mr-3" />
                            เพิ่มรายการคำขอ
                        </Button>
                    </div>
                )}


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
                                closeEdit={handleCancleEdit}
                            />
                        </div>
                    </div>
                ))}
                {/* Dialog */}
                {/* Dialog สร้างรายการหัวข้อคำขอ */}
                <BaseDialog
                    iswide={true}
                    disableClickOutside={true}
                    disableCloseButton={loadingCreateLoa}
                    isOpen={openDialogCreateSubjectLoa}
                    setIsOpen={setOpenDialogCreateSubjectLoa}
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
                                    สร้างรายการคำขอ
                                </Button>
                            </div>
                        </>
                    )}
                >
                    <CreateLoaSubjectForm
                        ref={formRef}
                        onFormvalidityChange={handleFormValidityChange}
                        onFormCreateSuccess={handleFormCreateSubjectLoaSuccess}
                        onLoading={handleLoadingCreateSubjectLoaList}
                    />
                </BaseDialog>
            </div>
            {/* Auth dialog */}
            <AuthDialog isOpen={openAuthDialog} />
        </>
    );
}

export default LoaSettingPage;