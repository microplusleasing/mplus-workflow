import { forwardRef, useEffect, useImperativeHandle, useRef, useState, useTransition } from "react";
import * as z from "zod";
import { RecreateRequestOtherSchema } from "@/schemas";
import { recreatecommentrequestother } from "@/lib/mssql-service";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { AuthDialog } from "@/components/dialog/auth-dialog";
import { FormError } from "./form-error";
import { FormSuccess } from "./form-success";
import MultipleFileUpload from "../custom/multiple-file-upload";


type RecreateRequestOtherProps = {
    doc_no: string;
    doc_id: string
    onFormvalidityChange: (isValid: boolean) => void;
    onFormCreateCommentSuccess: (success: boolean, successMessage: string) => void;
    onLoading: (loading: boolean) => void;
}

const RecreateRequestOther = forwardRef((props: RecreateRequestOtherProps, ref) => {

    const [error, setError] = useState<string | undefined>(undefined);
    const [success, setSuccess] = useState<string | undefined>(undefined);
    const [isPending, startTransition] = useTransition();
    const isSubmitting = useRef(false); // Track submission status

    const [loadingSubmitComment, setLoadingSubmitComment] = useState<boolean>(false);

    /* ... auth Dialog ... */
    const [openAuthDialog, setOpenAuthDialog] = useState(false);

    const form = useForm<z.infer<typeof RecreateRequestOtherSchema>>({
        resolver: zodResolver(RecreateRequestOtherSchema),
        mode: "onChange",
        defaultValues: {
            doc_id_field: props.doc_id,
            doc_no_field: props.doc_no,
            files_field: []
        }
    })

    // เพื่อรับค่าไฟล์แนบจาก component multiple-file-upload
    const handleFilesChange = (files: z.infer<typeof RecreateRequestOtherSchema.shape.files_field>) => {
        form.setValue("files_field", files); // Set the files_field in the form
        form.trigger("files_field");
    };

    useEffect(() => {
        props.onFormvalidityChange(form.formState.isValid)
    }, [form.formState.isValid, props])

    useImperativeHandle(ref, () => ({
        handleSubmitForm: () => {
            form.handleSubmit(onSubmit)();
        },
        isValid: form.formState.isValid,
    }));

    const onSubmit = (values: z.infer<typeof RecreateRequestOtherSchema>) => {
        if (isSubmitting.current) return; // Prevent duplicate submissions

        isSubmitting.current = true;
        setLoadingSubmitComment(true);
        setError("");
        setSuccess("");
        startTransition(async () => {
            const ValidateFields = RecreateRequestOtherSchema.safeParse(values)
            if (!ValidateFields.success) {
                setError(ValidateFields.error.errors[0].message);
                setLoadingSubmitComment(false)
                return;
            }

            try {
                const response = await recreatecommentrequestother(values);

                if (response.error) {
                    setError(response.error);
                }

                if (response.error) {
                    if (response.error === "unauthorized") {
                        setOpenAuthDialog(true);
                    }
    
                    setError(response.error);
                    return; // Early return on error
                }

                if (response.success) {
                    setSuccess(response.success);
                }

            } catch (error) {
                setError("Something went wrong")
            } finally {
                isSubmitting.current = false;
                setLoadingSubmitComment(false);
            }
        });
    };

    useEffect(() => {
        if (success) {
            // Notify parent component of success
            props.onFormCreateCommentSuccess(true, success);
        }
    }, [success]);

    useEffect(() => {
        props.onLoading(loadingSubmitComment)
    }, [loadingSubmitComment])

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <div className="space-y-4">
                    <FormField
                        control={form.control}
                        name="request_detail_field"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>รายละเอียดคำขอ</FormLabel>
                                <FormControl>
                                    <Textarea
                                        {...field}
                                        disabled={isPending || loadingSubmitComment}
                                        onChange={(e) => field.onChange(e.target.value)}
                                        placeholder="กรอก Comment"
                                        rows={8}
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
    )
})

export default RecreateRequestOther