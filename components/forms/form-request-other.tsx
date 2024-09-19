import { useState, useTransition, forwardRef, useImperativeHandle } from "react";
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
import { createrequestheaderapi } from "@/action/createRequstHeader";
import { FormError } from "./form-error";
import { FormSuccess } from "./form-success";
import MultipleFileUpload from "../custom/multiple-file-upload";

type Props = {
    subject: X_SUBJECT_LOA[];
    onFormvalidityChange: (isValid: boolean) => void;
};

// Wrap the form in forwardRef to enable ref forwarding
const RequestHeaderForm = forwardRef((props: Props, ref) => {
    const [error, setError] = useState<string | undefined>("");
    const [success, setSuccess] = useState<string | undefined>("");
    const [subject, setSubject] = useState<Props["subject"]>([]);
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        const fetchdata = async () => {
            fetch("/api/auth/fetchsubjectmaster", {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                },
            })
                .then((res) => res.json())
                .then((data: X_SUBJECT_LOA[]) => {
                    if (data.length === 0) {
                        setError("No data found");
                    }
                    if (data) {
                        setSubject(data);
                    }
                })
                .catch((e) => setError(`พบข้อผิดพลาด ${e.message ? "(" + e.message + ")" : ""}`));
        };

        fetchdata();
    }, []);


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

    // Function to update the form's file field
    const handleFilesChange = (files: z.infer<typeof RequestHeaderSchema.shape.files_field>) => {
        form.setValue("files_field", files); // Set the files_field in the form
    };

    // Notify parent of form validity when it changes
    useEffect(() => {
        props.onFormvalidityChange(form.formState.isValid);
    }, [form.formState.isValid, props]);

    // Expose the form submit handler via useImperativeHandle
    useImperativeHandle(ref, () => ({
        handleSubmitForm: () => {
            form.handleSubmit(onSubmit)();
        },
        isValid: form.formState.isValid,
    }));

    const onSubmit = (values: z.infer<typeof RequestHeaderSchema>) => {
        setError("");
        setSuccess("");
        startTransition(() => {
            createrequestheaderapi(values)
                .then((data) => {
                    if (data?.error) {
                        setError(data.error);
                    }
                    if (data?.success) {
                        setSuccess(data.success);
                    }
                })
                .catch(() => setError("Something went wrong"));
        });
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-4">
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
                                        disabled={isPending}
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
                                <FormLabel>ประเภทคำขอ</FormLabel>
                                <Select
                                    value={field.value}
                                    onValueChange={(value) => {
                                        field.onChange(value);
                                    }}
                                >
                                    <FormControl>
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="เลือกประเภทคำขอ" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectGroup>
                                            <SelectLabel>หัวข้อ</SelectLabel>
                                            {subject?.map((data, i) => (
                                                <SelectItem className="text-base" key={i} value={data.SUBJECT_ID || ""}>
                                                    {data.SUBJECT_NAME}
                                                </SelectItem>
                                            ))}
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
                                        placeholder="กรอกรายละเอียดของ request"
                                        rows={5}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    {/* Multiple File Upload */}
                    {/* <MultipleFileUpload onFilesChange={handleFilesChange} /> */}
                    <MultipleFileUpload onFilesChange={handleFilesChange} />
                    {/* Form Error or success */}
                    <FormError message={error} />
                    <FormSuccess message={success} />
                    {/* Submit Button */}
                    {false && (
                        <Button type="submit" disabled={!form.formState.isValid} className="w-full">
                            ส่งคำขอ
                        </Button>
                    )}

                </div>
            </form>
        </Form>
    );
});

export default RequestHeaderForm;
