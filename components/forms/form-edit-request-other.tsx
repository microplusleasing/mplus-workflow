import { useState, useTransition, forwardRef, useImperativeHandle } from "react";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { useEffect } from "react";
import { X_REQUEST_OTHER_DETAIL_ATTACH, X_REQUEST_OTHER_DETAIL_COMMENT } from "@prisma/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { EditRequestDetailSchema } from "@/schemas";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { editrequestotherdetail } from "@/lib/workflow-service";
import { FormError } from "./form-error";
import { FormSuccess } from "./form-success";
import { BeatLoader } from "react-spinners";
import { AuthDialog } from "../dialog/auth-dialog";
import { IOracleUsermap } from "@/lib/oracle-mapping";
import EditGallaryOtherHeaderRequestAttach from "../custom/request-other-header/owned-request-other-header/edit-gallary-other-request-header-attach";

type EditRequestHeaderFormProps = {
    data: (X_REQUEST_OTHER_DETAIL_COMMENT & {
        X_REQUEST_OTHER_DETAIL: {
            FILE_COUNT_ATTACHED: number;
        }[];
    } & IOracleUsermap) | undefined
    index: number
    fileAttach: X_REQUEST_OTHER_DETAIL_ATTACH[]
    row: number
    onFormvalidityChange: (isValid: boolean) => void;
    onLoading: (loading: boolean) => void;
    onFormClose: (close: boolean, status: 'success' | 'error' | 'close', message: string, index: number) => void
    onEditSuccess: (values: z.infer<typeof EditRequestDetailSchema>) => void
};

/* ... parent component : [CommentHistory] ... */
const EditRequestHeaderForm = forwardRef((props: EditRequestHeaderFormProps, ref) => {
    /* ... varaible state ... */
    const [error, setError] = useState<string | undefined>("");
    const [success, setSuccess] = useState<string | undefined>("");
    const [editSuccess, setEditSuccess] = useState<z.infer<typeof EditRequestDetailSchema> | undefined>(undefined);
    const [loadingEditRequestHeader, setLoadingEditRequestHeader] = useState(false);

    /* ... loading subject data ... */
    const [loading, setLoading] = useState(true);


    /* ... auth Dialog ... */
    const [openAuthDialog, setOpenAuthDialog] = useState(false);

    // กำหนดค่าเริ่มต้นให้กับ form และกำหนด resolver ให้กับ form (ref. on EditRequestDetailSchema)
    const form = useForm<z.infer<typeof EditRequestDetailSchema>>({
        resolver: zodResolver(EditRequestDetailSchema),
        mode: "onChange",
        defaultValues: {
            comment_id_field: props.data?.COMMENT_ID ?? '',
            detail_id_field: props.data?.DETAIL_ID ?? '',
            is_file_edit: false,
            request_detail_field: props.data?.STAGE_COMMENT ?? '',
            files_field: [], // Initialize files field as an empty array
        },
    });

    /* .... Function ... */
    const onSubmit = async (values: z.infer<typeof EditRequestDetailSchema>) => {
        try {
            // Reset states before starting
            setLoadingEditRequestHeader(true);
            setError("");
            setSuccess("");

            // API call
            const response = await editrequestotherdetail(values);

            // Handle error response
            if (response.error) {
                if (response.error === "unauthorized") {
                    setOpenAuthDialog(true);
                }

                setError(response.error);
                return; // Early return on error
            }

            // Handle success response
            if (response.success) {
                props.onFormClose(true, 'success', response.success, props.index); // Close dialog and notify parent
            }
        } catch (error) {
            setError("Something went wrong");
        } finally {
            setLoadingEditRequestHeader(false);
        }
    };

    // เพื่อส่งค่าไปยังหน้า Edit gallary.tsx และรับค่ากลับมา
    const handleFilesChange = (files: z.infer<typeof EditRequestDetailSchema.shape.files_field>) => {
        form.setValue("is_file_edit", true, { shouldDirty: true });
        if (files) {
            form.setValue("files_field", files, { shouldDirty: true });
            form.trigger("files_field");
        } else {
            form.setValue("files_field", [], { shouldDirty: true }); // Set to empty if needed
        }
    };

    // ใช้สำหรับเรียกใช้ function ในหน้านี้ จากหน้า workflow/page.tsx ผ่านปุ่ม submit ในหน้า workflow/page.tsx
    useImperativeHandle(ref, () => ({
        handleSubmitForm: () => {
            form.handleSubmit(onSubmit)();
        },
        isValid: form.formState.isValid,
    }));

    // เรียกข้อมูลจาก API ที่เก็บข้อมูลในตาราง X_SUBJECT_LOA มาแสดงผลใน dropdown จังหวะ page init
    useEffect(() => {
        setLoading(false);
    }, []);

    useEffect(() => {
        if (editSuccess) {
            props.onEditSuccess(editSuccess)
        }
    }, [editSuccess])

    // ใช้สำหรับการแสดงผล loading ปุ่มสร้าง ในหน้า workflow/page.tsx
    useEffect(() => {
        props.onLoading(loadingEditRequestHeader)
    }, [loadingEditRequestHeader])

    // ใช้สำหรับการแสดงผล enable/disable ปุ่ม submit ในหน้า workflow/page.tsx ด้วยค่า valid จากหน้านี้
    useEffect(() => {
        props.onFormvalidityChange(form.formState.isValid);
    }, [form.formState.isValid, props]);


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
                                        disabled={loading || loadingEditRequestHeader}
                                        placeholder="กรอกรายละเอียดของ request"
                                        rows={props.row}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    {/* Multiple File Upload */}
                    {(props.data?.X_REQUEST_OTHER_DETAIL?.[0]?.FILE_COUNT_ATTACHED ?? 0) > 0 && (
                        <FormItem>
                            <FormLabel />
                            {form.formState.errors.files_field && (
                                <FormMessage>
                                    {/* Check if there's a validation error for the entire files_field array */}
                                    {form.formState.errors.files_field.message}

                                    {/* If there are errors for individual files within the array */}
                                    {Array.isArray(form.formState.errors.files_field) && form.formState.errors.files_field.map((fileError, index) => (
                                        <div key={index}>
                                            {form.getValues(`files_field.${index}.fileName`)}
                                            {/* Error message for fileName */}
                                            {fileError?.fileName && (
                                                <div> - {fileError.fileName.message}</div>
                                            )}

                                            {/* Error message for fileType */}
                                            {fileError?.fileType && (
                                                <div> - {fileError.fileType.message}</div>
                                            )}

                                            {/* Error message for fileSize */}
                                            {fileError?.fileSize && (
                                                <div> - {fileError.fileSize.message}</div>
                                            )}

                                            {/* Error message for fileContent */}
                                            {fileError?.fileContent && (
                                                <div> - {fileError.fileContent.message}</div>
                                            )}
                                        </div>
                                    ))}
                                </FormMessage>
                            )}

                            {/* Multiple File Upload */}
                            <EditGallaryOtherHeaderRequestAttach
                                fileDataProp={props.fileAttach}
                                editLoading={loadingEditRequestHeader}
                                onFileEditChange={handleFilesChange}
                            />
                        </FormItem>
                    )}
                    {/* Edit loader */}
                    {loadingEditRequestHeader && (
                        <div className="flex justify-center items-center">
                            <BeatLoader />
                        </div>
                    )}
                    {/* Form Error or success */}
                    <FormError message={error} />
                    <FormSuccess message={success} />
                    {/* Submit button /  */}

                    {/* Submit button and cancle button */}
                    <div className="flex justify-end space-x-4">
                        <Button
                            type="submit"
                            disabled={(loading || loadingEditRequestHeader || !form.formState.isValid || !form.formState.isDirty)}
                            className="bg-blue-500 hover:bg-blue-700 text-white disabled:bg-gray-300 disabled:hover:bg-gray-100 disabled:text-gray-600 disabled:cursor-not-allowed"
                        >
                            ยืนยันการแก้ไข
                        </Button>
                        <Button
                            type="button"
                            onClick={() => props.onFormClose(true, 'close', '', props.index)}
                            disabled={loading || loadingEditRequestHeader}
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

export default EditRequestHeaderForm;
