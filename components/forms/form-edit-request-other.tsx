import { useState, useTransition, forwardRef, useImperativeHandle } from "react";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { useEffect } from "react";
import { X_REQUEST_OTHER_DETAIL_ATTACH, X_REQUEST_OTHER_DETAIL_COMMENT, X_SUBJECT_LOA } from "@prisma/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { EditRequestHeaderSchema } from "@/schemas";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { createrequestheader } from "@/lib/mssql-service";
import { FormError } from "./form-error";
import { FormSuccess } from "./form-success";
import MultipleFileUpload from "../custom/multiple-file-upload";
import { BeatLoader } from "react-spinners";
import { AuthDialog } from "../dialog/auth-dialog";
import { IOracleUsermap } from "@/lib/oracle-mapping";
import EditGallaryOtherHeaderRequestAttach from "../custom/edit-gallary-other-request-header-attach";

type RequestHeaderFormProps = {
    data: (X_REQUEST_OTHER_DETAIL_COMMENT & {
        X_REQUEST_OTHER_DETAIL: {
            FILE_COUNT_ATTACHED: number;
        };
    } & IOracleUsermap) | undefined
    fileAttach: X_REQUEST_OTHER_DETAIL_ATTACH[]
    row: number
    onFormvalidityChange: (isValid: boolean) => void;
    onFormCreateSuccess: (success: boolean, successMessage: string) => void;
    onLoading: (loading: boolean) => void;
    onSubmitEdit: () => void
    onCancleEdit: (edit_close: boolean) => void
};

// Wrap the form in forwardRef to enable ref forwarding
const RequestHeaderForm = forwardRef((props: RequestHeaderFormProps, ref) => {
    const [error, setError] = useState<string | undefined>("");
    const [success, setSuccess] = useState<string | undefined>("");
    const [isPending, startTransition] = useTransition();

    /* ... loading subject data ... */
    const [loading, setLoading] = useState(true);

    /* ... loadng create request header ... */
    const [loadingCreateRequestHeader, setLoadingCreateRequestHeader] = useState(false);

    /* ... auth Dialog ... */
    const [openAuthDialog, setOpenAuthDialog] = useState(false);

    const [isFileProcessing, setIsFileProcessing] = useState(false);

    // เรียกข้อมูลจาก API ที่เก็บข้อมูลในตาราง X_SUBJECT_LOA มาแสดงผลใน dropdown จังหวะ page init
    useEffect(() => {
        setLoading(false);
    }, []);

    // กำหนดค่าเริ่มต้นให้กับ form และกำหนด resolver ให้กับ form (ref. on EditRequestHeaderSchema)
    const form = useForm<z.infer<typeof EditRequestHeaderSchema>>({
        resolver: zodResolver(EditRequestHeaderSchema),
        mode: "onChange",
        defaultValues: {
            request_detail_field: props.data?.STAGE_COMMENT ?? '',
            files_field: [], // Initialize files field as an empty array
        },
    });

    // เพื่อส่งค่าไปยังหน้า Edit gallary.tsx และรับค่ากลับมา
    const handleFilesChange = (files: z.infer<typeof EditRequestHeaderSchema.shape.files_field>) => {
        if (files) {
            form.setValue("files_field", files, { shouldDirty: true }); // Set the files_field in the form
        } else {
            // Handle the case when files is null or undefined
            console.log("No files selected or invalid files");
            form.setValue("files_field", [], { shouldDirty: true }); // Set to empty if needed
        }
    };

    const handleFileProcess = (isProcess: boolean) => {
        console.log(`isProcess: ${isProcess}`);
        setIsFileProcessing(isProcess);
    }

    // ใช้สำหรับการแสดงผล enable/disable ปุ่ม submit ในหน้า workflow/page.tsx ด้วยค่า valid จากหน้านี้
    useEffect(() => {
        props.onFormvalidityChange(form.formState.isValid);
    }, [form.formState.isValid, props]);

    // ใช้สำหรับเรียกใช้ function ในหน้านี้ จากหน้า workflow/page.tsx ผ่านปุ่ม submit ในหน้า workflow/page.tsx
    useImperativeHandle(ref, () => ({
        handleSubmitForm: () => {
            form.handleSubmit(onSubmit)();
        },
        isValid: form.formState.isValid,
    }));

    const onSubmit = (values: z.infer<typeof EditRequestHeaderSchema>) => {
        // setLoadingCreateRequestHeader(true);
        // setError("");
        // setSuccess("");
        // startTransition(async () => {
        //     createrequestheader(values)
        //         .then((data) => {
        //             if (data?.error) {
        //                 setError(data.error);
        //             }
        //             if (data?.success) {
        //                 setSuccess(data.success);
        //             }

        //             setLoadingCreateRequestHeader(false)
        //         })
        //         .catch(() => {
        //             setError("Something went wrong")
        //             setLoadingCreateRequestHeader(false)
        //         });
        // });
    };

    // ใช้ส่งค่ากลับไปยัง workflow/page.tsx เพื่อแสดง toast และปิด dialog
    useEffect(() => {
        if (success) {
            // Notify parent component of success
            props.onFormCreateSuccess(true, success);
        }
    }, [success]);

    // ใช้สำหรับการแสดงผล loading ปุ่มสร้าง ในหน้า workflow/page.tsx
    useEffect(() => {
        props.onLoading(loadingCreateRequestHeader)
    }, [loadingCreateRequestHeader])

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-4">
                    {/* แสดง loading spinner ในระหว่างโหลดข้อมูล subject */}
                    {loading && (
                        <div className="flex justify-center items-center">
                            <BeatLoader></BeatLoader>
                        </div>
                    )}
                    {/* Request detail */}
                    <FormField
                        control={form.control}
                        name="request_detail_field"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>รายละเอียดคำขอ</FormLabel>
                                <FormControl>
                                    <Textarea
                                        {...field}
                                        onChange={(e) => field.onChange(e.target.value)}
                                        disabled={isPending || loading || loadingCreateRequestHeader}
                                        placeholder="กรอกรายละเอียดของ request"
                                        rows={props.row}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    {/* Multiple File Upload */}
                    {/* <MultipleFileUpload onFilesChange={handleFilesChange} /> */}
                    <EditGallaryOtherHeaderRequestAttach
                        fileDataProp={props.fileAttach}
                        onFileEditChange={handleFilesChange}
                        onFileProcess={handleFileProcess} />
                    {/* Form Error or success */}
                    <FormError message={error} />
                    <FormSuccess message={success} />
                    {/* Submit button /  */}

                    {/* Submit button and cancle button */}
                    <div className="flex justify-end space-x-4">
                        <Button
                            type="submit"
                            disabled={(isPending || loading || loadingCreateRequestHeader || !form.formState.isValid || !form.formState.isDirty) && !isFileProcessing}
                            className="bg-blue-500 hover:bg-blue-700 text-white disabled:bg-gray-300 disabled:hover:bg-gray-100 disabled:text-gray-600 disabled:cursor-not-allowed"
                        >
                            ยืนยันการแก้ไข
                        </Button>
                        <Button
                            type="button"
                            onClick={() => props.onCancleEdit(true)}
                            disabled={isPending || loading || loadingCreateRequestHeader}
                            className="bg-red-500 hover:bg-red-700 text-white"
                        >
                            ยกเลิก
                        </Button>
                    </div>

                </div>
            </form>

            {/* Auth dialog */}
            <AuthDialog isOpen={openAuthDialog} />
        </Form>
    );
});

export default RequestHeaderForm;
