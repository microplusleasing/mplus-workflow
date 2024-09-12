import * as z from "zod"

export const LoginSchema = z.object({
    username: z.string().min(2,
        {
            message: "Username must be at least 2 characters."
        }),
    password: z.string().min(1, {
        message: "Password is required"
    })
})