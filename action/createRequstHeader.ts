import * as z from "zod"
import { RequestHeaderSchema } from "@/schemas";

// Client-side function to call the API route
export const createRequestHeader = async (values: z.infer<typeof RequestHeaderSchema>) => {
    try {
        const response = await fetch('/api/auth/createrequestheaderapi', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(values),
        });

        const data = await response.json();

        if (!response.ok) {
            return { error: data.error || 'Failed to create request' };
        }

        return { success: data.success };
    } catch (error) {
        console.error('Error:', error);
        return { error: 'Something went wrong' };
    }
};
