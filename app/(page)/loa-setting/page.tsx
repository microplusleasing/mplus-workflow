"use client"

import HeaderBar from "@/components/custom/header-bar";
import { useEffect, useRef, useState } from "react";
import { checkoraclepermissionmenuid, deletesubjectloa, fetchloasubjectlist, updateloalist } from "@/lib/setting-loa-service";
import { X_SUBJECT_LOA, X_SUBJECT_LOA_LIST } from "@prisma/client";
import { LoaSubjectTable } from "@/components/custom/loa-setting/loa-subject-table";
import { IOracleUser } from "@/lib/oracle-mapping";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Pencil2Icon, ListBulletIcon, TrashIcon } from "@radix-ui/react-icons";
import { BaseDialog } from "@/components/dialog/base-dialog";
import { BarLoader, BeatLoader } from "react-spinners";
import CreateLoaSubjectForm from "@/components/forms/form-create-loa-subject";
import { AuthDialog } from "@/components/dialog/auth-dialog";
import { CustomPagination } from "@/components/custom/custom-pagination";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ConfirmDialog } from "@/components/dialog/confirm-dialog";
import { forkJoin } from "rxjs";
import { PermissionDialog } from "@/components/dialog/permission-dialog";
import { LoaSettingConfirmDialog } from "@/components/dialog/loa-setting-confirm-dialog";
import { UpdateLoaSubjectSchema } from "@/schemas";


const LoaSettingPage = () => {
    const [openTab, setOpenTab] = useState<string | undefined>(undefined);
    /* ... auth Dialog ... */
    const [openAuthDialog, setOpenAuthDialog] = useState(false);
    /* ... permission dialog ... */
    const [openPermissionDialog, setOpenPermissionDialog] = useState<boolean>(false)
    /* ... loa setting confirm dialog ... */
    const [lastloaedit, setLastloaedit] = useState<[string, string]>()
    const [openLoaSettingConfirmDialog, setOpenLoaSettingConfirmDialog] = useState<boolean>(false)

    const { toast } = useToast();

    /* ... page_size ... */
    const page_size = 5
    const [loasubjectlist, setLoasubjectlist] = useState<{
        data: (X_SUBJECT_LOA & {
            X_SUBJECT_LOA_LIST: (X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[];
        })[],
        pagesize: number,
        currentpage: number,
        rowcount: number,
        pagecount: number
    } | undefined>(undefined);
    const [loasubjectlisttemp, setLoasubjectlisttemp] = useState<{
        data: (X_SUBJECT_LOA & {
            X_SUBJECT_LOA_LIST: (X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[];
        })[],
        pagesize: number,
        currentpage: number,
        rowcount: number,
        pagecount: number,
    } | undefined>(undefined);
    const [loasubjectlist_currentPage, setLoasubjectlist_currentPage] = useState(1)
    const [loasubjectlist_pageArrayCount, setLoasubjectlist_pageArrayCount] = useState<[] | unknown[]>([])

    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | undefined>(undefined);
    const [editState, setEditState] = useState<boolean[]>([]);
    const [isDataEdit, setIsDataEdit] = useState<boolean[]>([]);
    const [loading, setLoading] = useState<boolean>(false)

    /* ... create Loa list ... */
    const [loadingCreateLoa, setLoadingCreateLoa] = useState(false);
    const [openDialogCreateSubjectLoa, setOpenDialogCreateSubjectLoa] = useState(false);
    const formRef = useRef<{ handleSubmitForm: () => void, isValid: boolean, createSuccess: boolean }>(null)
    const [isFormValid, setIsFormValid] = useState(false);

    /* ... delete Loa list ... */
    const [openDialogDeleteSubjectLoa, setOpenDialogDeleteSubjectLoa] = useState(false)

    /*... loading dialog ... */
    const [loadingDialog, setLoadingDialog] = useState(false);

    const [dialogDelete, setDialogDelete] = useState<
        {
            dialogTitle: string
            dialogDescription: string
            onConfirm: () => Promise<void>
        } | undefined>(undefined)

    /* ...  OnInit ... */
    useEffect(() => {
        if (formRef.current) {
            setIsFormValid(formRef.current.isValid);
        }

        fetchData(1);
    }, [])

    const fetchData = async (page_no: number) => {
        setLoading(true)

        const page_no_current = page_no ?? 1
        try {

            forkJoin([
                checkoraclepermissionmenuid({ menuid: process.env.PERM_LOA_SETTING_ID ?? '9102' }),
                fetchloasubjectlist({ page_no: page_no_current, page_size: page_size })
            ]).subscribe({
                next: (response) => {
                    const [res_permission, res_loa_subject] = response

                    /* ... permission ... */

                    if (res_permission.isError) {
                        setError(res_permission.responseData.message)
                        setOpenPermissionDialog(true)
                        return;
                    }

                    if (res_permission.responseData.status !== 200) {
                        setError(res_permission.responseData.message)
                        setOpenPermissionDialog(true)
                        return;
                    }

                    if (res_permission.responseData.data.au_open !== 'Y') {
                        setError(res_permission.responseData.message)
                        setOpenPermissionDialog(true)
                        return;
                    }

                    /* ... loa_subject... */

                    if (res_loa_subject.responseData.status === 403) {
                        setOpenAuthDialog(true)
                    }

                    if (res_loa_subject.isError) {
                        setError(res_loa_subject.responseData.message)
                        return;
                    }

                    if (res_loa_subject.responseData.status !== 200) {
                        setError(res_loa_subject.responseData.message);
                        return;
                    }

                    if (res_loa_subject.responseData.data.data.length === 0) {
                        setSuccess(true);
                        setLoasubjectlist(undefined)
                        setError(res_loa_subject.responseData.message);
                    }

                    if (res_loa_subject.responseData.data.data.length > 0) {
                        console.log(res_loa_subject.responseData.data);
                        setLoasubjectlist(structuredClone(res_loa_subject.responseData.data));
                        setLoasubjectlisttemp(structuredClone(res_loa_subject.responseData.data))
                        setLoasubjectlist_currentPage(res_loa_subject.responseData.data.currentpage)
                        const loasubjectlist_pagecountloop = Array.from({ length: res_loa_subject.responseData.data.pagecount })
                        setLoasubjectlist_pageArrayCount(loasubjectlist_pagecountloop)

                    }
                    setEditState(new Array(res_loa_subject.responseData.data.data.length).fill(false));
                    setIsDataEdit(new Array(res_loa_subject.responseData.data.data.length).fill(false));
                    setSuccess(true);


                }, error: (error) => {

                }, complete: () => {

                }
            })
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

    const handleOnclickDeleateLoa = async (item: X_SUBJECT_LOA & {
        X_SUBJECT_LOA_LIST: (X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[];
    }) => {

        setDialogDelete({
            dialogDescription: `ท่านต้องการที่จะลบรายการ ${item.SUBJECT_NAME} ใช่หรือไม่`,
            dialogTitle: `ยืนยันการลบรายการคำขอ`,
            onConfirm: async () => {
                deleteSubjectLoa(item.SUBJECT_ID)
            }
        })
        setOpenDialogDeleteSubjectLoa(true)
    }

    const deleteSubjectLoa = async (subject_id: string) => {
        setLoadingDialog(true)
        const res = await deletesubjectloa({ subject_id: subject_id })
        if (res.responseData.status === 403) {
            setOpenAuthDialog(true)
        }

        if (res.isError) {
            setLoadingDialog(false)
            toast({
                title: `ผิดพลาด ❌`,
                description: `${res.responseData.message ?? `ลบรายการไม่สำเร็จ !`}`,
                duration: 4000
            })
        }

        if (res.responseData.status !== 200) {
            setLoadingDialog(false)
            toast({
                title: `ผิดพลาด ❌`,
                description: `${res.responseData.message ?? `ลบรายการไม่สำเร็จ !`}`,
                duration: 4000
            })
        }

        if (res.responseData.delete_status === false) {
            setLoadingDialog(false)
            toast({
                title: `ผิดพลาด ❌`,
                description: `${res.responseData.message ?? `ลบรายการไม่สำเร็จ !`}`,
                duration: 4000
            })
        }

        if (res.responseData.delete_status === true) {
            toast({
                title: `สำเร็จ ✅`,
                description: `${res.responseData.message ?? `ลบรายการสำเร็จ !`}`,
                duration: 4000
            })

            fetchData(loasubjectlist_currentPage)
            setLoadingDialog(false)
        }
    }

    const handleCancleEdit = async (
        close: boolean,
        status: 'close' | 'error' | 'success' | 'close_from_other_tab',
        currentpage: number,
        resultUpdate: (X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[] | null,
        message: string,
        index: number
    ) => {

        if (close) {

            setEditState((prev) =>
                prev.map((editState, i) => (i === index ? !editState : editState)))

            if (status === 'error') {
                toast({
                    title: `ผิดพลาด ❌`,
                    description: `${message ?? `แก้ไขข้อมูลไม่สำเร็จ !`}`,
                    duration: 4000
                })
            }

            if (status === 'success') {
                await fetchData(currentpage);
                toast({
                    title: 'แก้ไขข้อมูลสำเร็จ ✅',
                    description: `${message ?? 'อัพเดทข้อมูลสำเร็จ'}`,
                    duration: 4000
                })
            }

            if (status === 'close_from_other_tab') {
                setLoasubjectlisttemp((prev) => {
                    if (!prev || !loasubjectlist) return prev;

                    // Create a copy of `prev`
                    const updatedData = prev.data.map((item, i) => {
                        if (i === index) {
                            // Return a new object with the updated X_SUBJECT_LOA_LIST for the specified index
                            return {
                                ...item,
                                X_SUBJECT_LOA_LIST: loasubjectlist.data[i].X_SUBJECT_LOA_LIST.map((item_loa, index_loa) => {
                                    return {
                                        ...item_loa,
                                        LOA_STAGE: index_loa + 1
                                    }
                                })
                            };
                        } else {

                            return item;
                        }
                        // Return the item as is for other indices
                    });

                    // Return the updated state
                    return { ...prev, data: updatedData };
                });

                setIsDataEdit(new Array(loasubjectlist?.data.length).fill(false));

                /* ... force tab that edit and cancle open ... */
                setOpenTab(`item-${index + 1}`);
            }
        }
    }

    /* ... handle pagination ... */
    const onClickPreviousPagination_loasubjectlist = async () => {
        try {

            /* ... check save loa recent ... */
            const isEverEditLoa = isDataEdit.some((item) => item === true)

            if (isEverEditLoa) {
                isDataEdit.map((prev, i) => {
                    if (prev === true) {
                        setLastloaedit([loasubjectlisttemp?.data[i].SUBJECT_ID ?? '', loasubjectlisttemp?.data[i].SUBJECT_NAME ?? ''])
                    }
                })
                setOpenLoaSettingConfirmDialog(true)
            } else {
                setLoading(true)
                const response = await fetchloasubjectlist({
                    page_no: loasubjectlist_currentPage - 1,
                    page_size: page_size
                })

                /* ... handle unauthorized ... */
                if (response.responseData.status === 403) {
                    setOpenAuthDialog(true)
                }

                if (response.isError) {
                    setError(response.responseData.message)
                    return;
                }

                if (response.responseData.status !== 200) {
                    setError(response.responseData.message);
                    return;
                }

                if (response.responseData.data.data.length === 0) {
                    setLoasubjectlist(undefined)
                    setError(response.responseData.message);
                    return;
                }

                if (response.responseData.data.data.length > 0) {
                    setLoasubjectlist(structuredClone(response.responseData.data));
                    setLoasubjectlisttemp(structuredClone(response.responseData.data))
                    setLoasubjectlist_currentPage(response.responseData.data.currentpage)
                    const loasubjectlist_pagecountloop = Array.from({ length: response.responseData.data.pagecount })
                    setLoasubjectlist_pageArrayCount(loasubjectlist_pagecountloop)
                }
                setEditState(new Array(response.responseData.data.data.length).fill(false));
                setOpenTab('');
                setSuccess(true);
            }

        } catch (error: any) {
            setError(error.message)
        } finally {
            setLoading(false)
        }
    }

    const onClickNextPagination_loasubjectlist = async () => {
        try {

            /* ... check save loa recent ... */
            const isEverEditLoa = isDataEdit.some((item) => item === true)

            if (isEverEditLoa) {
                isDataEdit.map((prev, i) => {
                    if (prev === true) {
                        setLastloaedit([loasubjectlisttemp?.data[i].SUBJECT_ID ?? '', loasubjectlisttemp?.data[i].SUBJECT_NAME ?? ''])
                    }
                })
                setOpenLoaSettingConfirmDialog(true)
            } else {

                setLoading(true)
                const response = await fetchloasubjectlist({
                    page_no: loasubjectlist_currentPage + 1,
                    page_size: page_size
                })

                /* ... handle unauthorized ... */
                if (response.responseData.status === 403) {
                    setOpenAuthDialog(true)
                }

                if (response.isError) {
                    setError(response.responseData.message)
                    return;
                }

                if (response.responseData.status !== 200) {
                    setError(response.responseData.message);
                    return;
                }

                if (response.responseData.data.data.length === 0) {
                    setLoasubjectlist(undefined)
                    setError(response.responseData.message);
                    return;
                }

                if (response.responseData.data.data.length > 0) {
                    setLoasubjectlist(structuredClone(response.responseData.data));
                    setLoasubjectlisttemp(structuredClone(response.responseData.data))
                    setLoasubjectlist_currentPage(response.responseData.data.currentpage)
                    const loasubjectlist_pagecountloop = Array.from({ length: response.responseData.data.pagecount })
                    setLoasubjectlist_pageArrayCount(loasubjectlist_pagecountloop)
                }
                setEditState(new Array(response.responseData.data.data.length).fill(false));
                setOpenTab('');
                setSuccess(true);
            }

        } catch (error: any) {
            setError(error.message)
        } finally {
            setLoading(false)
        }
    }

    const onclickPagination = async (page_no: number) => {
        try {

            /* ... check save loa recent ... */
            const isEverEditLoa = isDataEdit.some((item) => item === true)

            if (isEverEditLoa) {
                isDataEdit.map((prev, i) => {
                    if (prev === true) {
                        setLastloaedit([loasubjectlisttemp?.data[i].SUBJECT_ID ?? '', loasubjectlisttemp?.data[i].SUBJECT_NAME ?? ''])
                    }
                })
                setOpenLoaSettingConfirmDialog(true)
            } else {
                setLoading(true)
                const response = await fetchloasubjectlist({
                    page_no: page_no,
                    page_size: page_size
                })

                /* ... handle unauthorized ... */
                if (response.responseData.status === 403) {
                    setOpenAuthDialog(true)
                }

                if (response.isError) {
                    setError(response.responseData.message)
                    return;
                }

                if (response.responseData.status !== 200) {
                    setError(response.responseData.message);
                    return;
                }

                if (response.responseData.data.data.length === 0) {
                    setLoasubjectlist(undefined)
                    setError(response.responseData.message);
                    return;
                }

                if (response.responseData.data.data.length > 0) {
                    console.log(response.responseData.data);
                    setLoasubjectlist(structuredClone(response.responseData.data));
                    setLoasubjectlisttemp(structuredClone(response.responseData.data))
                    setLoasubjectlist_currentPage(response.responseData.data.currentpage)
                    const loasubjectlist_pagecountloop = Array.from({ length: response.responseData.data.pagecount })
                    setLoasubjectlist_pageArrayCount(loasubjectlist_pagecountloop)
                }
                setEditState(new Array(response.responseData.data.data.length).fill(false));
                setOpenTab('');
                setSuccess(true);
            }

        } catch (error: any) {
            setError(error.message)
        } finally {
            setLoading(false)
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

        fetchData(1);
    }

    const handleLoadingCreateSubjectLoaList = (loading: boolean) => {
        setLoadingCreateLoa(loading)
    }

    const handleDataEditChange = (isedit: boolean, index: number) => {
        setIsDataEdit((prev) =>
            prev.map((item, i) => (i === index ? isedit : item)))
    }

    const handleDataTempChange = (data: (X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[], index: number) => {
        setLoasubjectlisttemp((prev) => {
            if (!prev) return prev;

            prev.data.map((item, i) => {
                if (i === index) {
                    item.X_SUBJECT_LOA_LIST = data
                }
            })
            return prev
        })
    }

    const toggleAccordion = (subject_id: string) => {
        console.log(`subject id is : ${subject_id} (onClick)`)



        const isEverEditLoa = isDataEdit.some((item) => item === true)

        if (isEverEditLoa) {
            isDataEdit.map((prev, i) => {
                if (prev === true) {
                    setLastloaedit([loasubjectlisttemp?.data[i].SUBJECT_ID ?? '', loasubjectlisttemp?.data[i].SUBJECT_NAME ?? ''])
                }
            })
            setOpenLoaSettingConfirmDialog(true)
        }
    }

    const onClickConfirmSaveLoa = async (subject_id: string): Promise<void> => {
        console.log(`trigger confirm save loa setting : ${subject_id}, isConfirm = true`)

        /*... บันทึกรายการ ( waring dialog loa setting change )...*/

        /* .... หา index ของรายการ loasubjectlist ที่ถูกแก้ไข ... */

        let index_loalist = 0
        const isEverEditLoa = isDataEdit.some((item) => item === true)
        if (isEverEditLoa) {
            isDataEdit.map((prev, i) => {
                if (prev === true) {
                    index_loalist = i
                    return
                }
            })
            const isLineOaStatus = loasubjectlisttemp?.data[index_loalist].X_SUBJECT_LOA_LIST.some((loalist, i) => i == 0 && !loalist.oracle_user.full_name)

            /* ... try catch handle zod map validate error ... */
            try {
                const updatedata = UpdateLoaSubjectSchema.parse({
                    subject_id_field: subject_id,
                    is_line_oa: isLineOaStatus,
                    subject_loa_list_field:
                    loasubjectlisttemp?.data[index_loalist].X_SUBJECT_LOA_LIST.map((item => ({
                            subject_id: item.SUBJECT_ID ?? '',
                            loa_stage_field: item.LOA_STAGE ?? '',
                            loa_id_field: item.LOA_ID ?? ''
                        })))
                })

                /* ... try catch handle call api updateloalist error ...*/
                try {
                    const result = await updateloalist(updatedata)

                    if (result.responseData.status === 403) {
                        setOpenAuthDialog(true)
                    }

                    if (result.isError) {
                        handleCancleEdit(true, 'error', loasubjectlist_currentPage, null, result.responseData.message ?? `อัพเดทรายการคำขอไม่สำเร็จ !`, index_loalist)
                    }

                    /* ... success update loa list ... */

                    if (!result.isError) {
                        handleCancleEdit(true, 'success', loasubjectlist_currentPage, result.responseData.data ?? null, result.responseData.message ?? `อัพเดทรายการคำขอสำเร็จ !`, index_loalist)
                    }

                    setOpenTab(`item-${index_loalist + 1}`)

                } catch (e: any) {
                    toast({
                        title: `ผิดพลาด ❌`,
                        description: `Fail to call api updateloalist : ${e.message ? e.message : `no error message`}`,
                        duration: 4000
                    })
                }
            } catch (e: any) {
                toast({
                    title: `ผิดพลาด ❌`,
                    description: `validate type of loalist error : ${e.message ? e.message : `No error message`}`,
                    duration: 4000
                })
            }

        } else {
            toast({
                title: `ผิดพลาด ❌`,
                description: `ไม่พบรายการข้อมูลการแก้ไขรายการ`,
                duration: 4000
            })
        }
    }

    const onClickCancleSaveLoa = async (subject_id: string): Promise<void> => {
        console.log(`trigger confirm cancle save loa setting : ${subject_id}, isConfirm = false`)

        /* ... ยกเลิกรายการ ( warning dialog loa setting change ) ... */
        /*... ใช้ค่า index ของรายการ loa ที่มีการแก้ไข ... */

        isDataEdit.map((prev, i) => {
            if (prev === true) {
                handleCancleEdit(true, 'close_from_other_tab', loasubjectlist_currentPage, null, 'close_message', i)
            }
        })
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
                {success && !loading && (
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

                {success && loasubjectlist && loasubjectlisttemp?.data.length !== 0 && !loading && (
                    <>
                        <Accordion type="single" collapsible value={openTab} onValueChange={setOpenTab} className="w-full">
                            {loasubjectlisttemp?.data.map((item, i) => (
                                <>
                                    <div key={i} className="flex flex-col items-center justify-center w-full">
                                        <AccordionItem className="w-[90%]" value={`item-${i + 1}`}>
                                            <AccordionTrigger onClick={() => toggleAccordion(item.SUBJECT_ID)}>
                                                <div className="flex flex-row justify-between w-[90%]">
                                                    <p className="text-lg w-[90%] text-left">
                                                        {item.SUBJECT_NAME}
                                                    </p>
                                                </div>
                                            </AccordionTrigger>
                                            <AccordionContent>
                                                <div className="flex flex-row justify-between w-full">
                                                    <p className="text-lg w-[90%] text-left">
                                                        {/* {item.SUBJECT_NAME} */}
                                                    </p>


                                                    {!editState[i] && (
                                                        <div className="flex flex-row-reverse gap-x-3">
                                                            <div>
                                                                <Button
                                                                    size="lg"
                                                                    onClick={() => {
                                                                        handleOnCLickEditLoa(i)
                                                                    }}
                                                                >
                                                                    <Pencil2Icon className="h-4 w-4 mr-2" />
                                                                    แก้ไข
                                                                </Button>
                                                            </div>
                                                            <div>
                                                                <Button
                                                                    size="lg"
                                                                    onClick={() => {
                                                                        handleOnclickDeleateLoa(item)
                                                                    }}
                                                                >
                                                                    <TrashIcon className="h-4 w-4 mr-2" />
                                                                    ลบรายการคำขอ
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex flex-col items-center justify-center w-full">

                                                    <LoaSubjectTable
                                                        data={item.X_SUBJECT_LOA_LIST}
                                                        originalData={loasubjectlist.data[i].X_SUBJECT_LOA_LIST}
                                                        subject_id={item.SUBJECT_ID}
                                                        currentpage={loasubjectlist_currentPage}
                                                        index={i}
                                                        isEdit={editState[i]}
                                                        isDataEdit={isDataEdit[i]}
                                                        closeEdit={handleCancleEdit}
                                                        onDataEditChange={handleDataEditChange}
                                                        onDataChange={handleDataTempChange}
                                                    />
                                                </div>
                                            </AccordionContent>
                                        </AccordionItem>
                                    </div>
                                </>
                            ))}
                        </Accordion>
                        <div className="mt-4">
                            <CustomPagination
                                data={loasubjectlist}
                                currentPage={loasubjectlist_currentPage}
                                pageArraycount={loasubjectlist_pageArrayCount}
                                presetEllipsis={3}
                                onClickPrevious={onClickPreviousPagination_loasubjectlist}
                                onClickNext={onClickNextPagination_loasubjectlist}
                                onClickPage={onclickPagination}>

                            </CustomPagination>
                        </div>
                    </>
                )}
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
                {/* Dialog Confirm ลบรายการคำขอ */}
                {dialogDelete && (
                    <ConfirmDialog
                        isOpen={openDialogDeleteSubjectLoa}
                        setIsOpen={setOpenDialogDeleteSubjectLoa}
                        dialogTitle={dialogDelete.dialogTitle}
                        dialogDescription={[dialogDelete.dialogDescription]}
                        onConfirm={dialogDelete?.onConfirm}
                    />
                )}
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
            </div>
            {/* Loa setting confirm dialog */}
            <LoaSettingConfirmDialog
                isOpen={openLoaSettingConfirmDialog}
                setIsOpen={setOpenLoaSettingConfirmDialog}
                subject_id={lastloaedit ? lastloaedit[0] : ''}
                subject_name={lastloaedit ? lastloaedit[1] : ''}
                onConfirm={() => onClickConfirmSaveLoa(lastloaedit ? lastloaedit[0] : '')}
                onCancle={() => onClickCancleSaveLoa(lastloaedit ? lastloaedit[0] : '')}
            />
            {/* Auth dialog */}
            <AuthDialog isOpen={openAuthDialog} />
            {/* Permission Dialog */}
            <PermissionDialog isOpen={openPermissionDialog} />
        </>
    );
}

export default LoaSettingPage;