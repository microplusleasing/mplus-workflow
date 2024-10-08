import { useState, useTransition, forwardRef, useImperativeHandle, useRef } from "react";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { useEffect } from "react";
import { X_SUBJECT_LOA } from "@prisma/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { RequestHeaderSchema } from "@/schemas";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createrequestheader } from "@/lib/workflow-service";
import { FormError } from "./form-error";
import { FormSuccess } from "./form-success";
import MultipleFileUpload from "../custom/multiple-file-upload";
import { BeatLoader } from "react-spinners";
import { AuthDialog } from "../dialog/auth-dialog";
import { set } from "date-fns";

type RequestHeaderFormProps = {
    subject: X_SUBJECT_LOA[];
    onFormvalidityChange: (isValid: boolean) => void;
    onFormCreateSuccess: (success: boolean, successMessage: string) => void;
    onLoading: (loading: boolean) => void;
};

// Wrap the form in forwardRef to enable ref forwarding
const RequestHeaderForm = forwardRef((props: RequestHeaderFormProps, ref) => {
    const [error, setError] = useState<string | undefined>("");
    const [success, setSuccess] = useState<string | undefined>("");
    const [subject, setSubject] = useState<RequestHeaderFormProps["subject"]>([]);
    const [isPending, startTransition] = useTransition();
    const isSubmitting = useRef(false); // Track submission status

    /* ... loading subject data ... */
    const [loading, setLoading] = useState(true);

    /* ... loadng create request header ... */
    const [loadingCreateRequestHeader, setLoadingCreateRequestHeader] = useState(false);

    /* ... auth Dialog ... */
    const [openAuthDialog, setOpenAuthDialog] = useState(false);

    // เรียกข้อมูลจาก API ที่เก็บข้อมูลในตาราง X_SUBJECT_LOA มาแสดงผลใน dropdown จังหวะ page init
    useEffect(() => {
        setLoading(true);
        const fetchdata = async () => {
            fetch("/api/auth/fetchsubjectmaster", {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                },
            })
                .then((res) => {

                    if (res.status === 403) {
                        setOpenAuthDialog(true)
                    }

                    return res.json()
                })
                .then((data: X_SUBJECT_LOA[]) => {
                    if (data.length === 0) {
                        setError("No data found");
                    }
                    if (data) {
                        setSubject(data);
                    }

                    setLoading(false)
                })
                .catch((e) => {
                    setError(`พบข้อผิดพลาด ${e.message ? "(" + e.message + ")" : ""}`)
                    setLoading(false)
                });
        };

        fetchdata();
    }, []);

    // กำหนดค่าเริ่มต้นให้กับ form และกำหนด resolver ให้กับ form (ref. on RequestHeaderSchema)
    const form = useForm<z.infer<typeof RequestHeaderSchema>>({
        resolver: zodResolver(RequestHeaderSchema),
        mode: "onChange",
        defaultValues: {
            title_name_field: "",
            subject_id_field: "",
            request_detail_field: "",
            files_field: [], // Initialize files field as an empty array
        },
    });

    // เพื่อรับค่าไฟล์แนบจาก component multiple-file-upload
    const handleFilesChange = (files: z.infer<typeof RequestHeaderSchema.shape.files_field>) => {
        form.setValue("files_field", files); // Set the files_field in the form
        form.trigger("files_field");
    };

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

    const onSubmit = (values: z.infer<typeof RequestHeaderSchema>) => {
        if (isSubmitting.current) return; // Prevent duplicate submissions

        isSubmitting.current = true
        setLoadingCreateRequestHeader(true);
        setError("");
        setSuccess("");
        startTransition(async () => {
            try {
                const response = await createrequestheader(values);

                if (response.error) {
                    if (response.error === 'unauthorized') {
                        setOpenAuthDialog(true);
                    }

                    setError(response.error);
                    return;
                }

                if (response.success) {
                    setSuccess(response.success);
                }

                setLoadingCreateRequestHeader(false);

            } catch (error: any) {
                setError(`Something went wrong ${error.message ? "(" + error.message + ")" : ""}`)
            } finally {
                isSubmitting.current = false;
                setLoadingCreateRequestHeader(false);
            }


        });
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
                    {/* Title name */}
                    <FormField
                        control={form.control}
                        name="title_name_field"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>หัวข้อ</FormLabel>
                                <FormControl>
                                    <Input
                                        {...field}
                                        disabled={isPending || loading || loadingCreateRequestHeader}
                                        onChange={(e) => field.onChange(e.target.value)}
                                        placeholder="กรอกหัวข้อของ request"
                                        type="text"
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {/* Subject */}
                    <FormField
                        control={form.control}
                        name="subject_id_field"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>ประเภทคำขอ </FormLabel>
                                <Select
                                    value={field.value}
                                    onValueChange={(value) => {
                                        field.onChange(value);
                                    }}
                                    disabled={isPending || loading || loadingCreateRequestHeader}
                                >
                                    <FormControl>
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="เลือกประเภทคำขอ" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectGroup>
                                            <SelectLabel>หัวข้อ</SelectLabel>
                                            {Array.isArray(subject) && subject.length > 0 ? (
                                                subject.map((data, i) => (
                                                    <SelectItem className="text-base" key={i} value={data.SUBJECT_ID || ""}>
                                                        {data.SUBJECT_NAME}
                                                    </SelectItem>
                                                ))
                                            ) : (
                                                <SelectItem className="text-base" key="blank-subject" value="no-selection">
                                                    ไม่พบรายการหัวข้อคำขอในระบบ
                                                </SelectItem>
                                            )}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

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
                                        rows={5}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    {/* Display FormMessage for file validation error */}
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
                        <MultipleFileUpload onFilesChange={handleFilesChange} />
                    </FormItem>
                    {/* Form Error or success */}
                    <FormError message={error} />
                    <FormSuccess message={success} />

                </div>
            </form>

            {/* Auth dialog */}
            <AuthDialog isOpen={openAuthDialog} />
        </Form>
    );
});

export default RequestHeaderForm;
