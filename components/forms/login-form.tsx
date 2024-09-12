"use client"

import { login } from "@/lib/authentication";
import * as z from "zod"
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoginSchema } from "@/schemas";
import { CardWarpper } from "@/components/custom/card-warpper";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage
} from "../ui/form";
import { useState, useTransition } from "react";
import { Input } from "../ui/input";
import { FormError } from "@/components/forms/form-error";
import { FormSuccess } from "@/components/forms/form-success";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";
import { DEFAULT_LOGIN_REDIRECT } from "@/routes";
import { BeatLoader } from "react-spinners";

const LoginForm = () => {

    const router = useRouter()
    const [error, setError] = useState<string | undefined>("");
    const [success, setSuccess] = useState<string | undefined>("");
    const [isPending, startTransition] = useTransition();

    const form = useForm<z.infer<typeof LoginSchema>>({
        resolver: zodResolver(LoginSchema),
        defaultValues: {
            username: "",
            password: ""
        }
    })

    const onSubmit = (values: z.infer<typeof LoginSchema>) => {
        setError("")
        setSuccess("")
        startTransition(() => {
            login(values)
                .then((data) => {
                    if (data?.error) {
                        setError(data.error)
                    }

                    if (data?.success) {
                        setSuccess(data.success)
                        router.push(DEFAULT_LOGIN_REDIRECT)
                    }

                }).catch(() => setError("Something went wrong"))
        })
    }

    return (
        <CardWarpper
            headerLabel="หน้าจอ login เข้าใช้งานระบบงาน Workflow">
            <Form {...form}>
                <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-6"
                >
                    <div className="space-y-4">
                        {/* username */}
                        <FormField
                            control={form.control}
                            name="username"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Username</FormLabel>
                                    <FormControl>
                                        <Input
                                            {...field}
                                            disabled={isPending}
                                            placeholder="username"
                                            type="text"
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}>
                        </FormField>
                        {/* password */}
                        <FormField
                            control={form.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Password</FormLabel>
                                    <FormControl>
                                        <Input
                                            {...field}
                                            disabled={isPending}
                                            placeholder="******"
                                            type="password" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        >
                        </FormField>
                    </div>
                    {/* Loading  */}
                    {isPending && (
                        <div className="flex items-center justify-center">
                            <BeatLoader />
                        </div>
                    )}
                    {/* Error andd Success message */}
                    <FormError message={error} />
                    <FormSuccess message={success} />
                    {/* Submit button */}
                    <Button
                        disabled={isPending}
                        typeof="submit"
                        className="w-full">
                        Login
                    </Button>
                </form>
            </Form>
        </CardWarpper>
    );
}

export default LoginForm;