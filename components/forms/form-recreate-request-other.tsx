import { forwardRef, useEffect, useImperativeHandle, useState, useTransition } from "react";
import * as z from "zod";
import { RecreateRequestOtherSchema } from "@/schemas";
import { createcommentapproverrequestother } from "@/lib/mssql-service";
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

    const [loadingSubmitComment, setLoadingSubmitComment] = useState<boolean>(false);

    /* ... auth Dialog ... */
    const [openAuthDialog, setOpenAuthDialog] = useState(false);

    const form = useForm<z.infer<typeof RecreateRequestOtherSchema>>({
        resolver: zodResolver(RecreateRequestOtherSchema),
        mode: "onChange",
        defaultValues: {
            comment: "",
            doc_id: props.doc_id,
            doc_no: props.doc_no,
            files_field: []
        }
    })

    // เพื่อรับค่าไฟล์แนบจาก component multiple-file-upload
    const handleFilesChange = (files: z.infer<typeof RecreateRequestOtherSchema.shape.files_field>) => {
        form.setValue("files_field", files); // Set the files_field in the form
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
            createcommentapproverrequestother({ comment: values.comment, doc_id: props.doc_id, doc_no: props.doc_no })
                .then((data) => {
                    console.log(`data: ${JSON.stringify(data)}`)
                    if (data.isError) {
                        setError(data.responseData.message);
                    }

                    if (data.responseData.status === 403) {
                        setOpenAuthDialog(true)
                    }

                    if (data.responseData.status === 200) {

                        setSuccess(data.responseData.data.message);
                    }


                    setLoadingSubmitComment(false)
                })
                .catch(() => {
                    setError("Something went wrong")
                    setLoadingSubmitComment(false)
                });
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
                        name="comment"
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
                    {/* Multiple File Upload */}
                    <MultipleFileUpload onFilesChange={handleFilesChange} />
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