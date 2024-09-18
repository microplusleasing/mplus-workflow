import * as z from "zod"
import { RequestHeaderSchema } from "@/schemas";

// Client-side function to call the API route
export const createRequestHeader = async (values: z.infer<typeof RequestHeaderSchema>) => {
    try {

        // Create a new FormData object
        const formData = new FormData();

        // Append the form data to the FormData object
        formData.append('title_name_field', values.title_name_field);
        formData.append('subject_id_field', values.subject_id_field);
        formData.append('request_detail_field', values.request_detail_field);

        // Append the files to the FormData object
        if (values.files_field) {
            values.files_field.forEach((file, index) => {
                formData.append(`files_field[${index}][fileName]`, file.fileName);
                formData.append(`files_field[${index}][fileType]`, file.fileType);
                formData.append(`files_field[${index}][fileSize]`, file.fileSize.toString());
                formData.append(`files_field[${index}][fileContent]`, file.fileContent); // Blob here
            });
        }

        const response = await fetch('/api/auth/createrequestheaderapi', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: formData,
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
