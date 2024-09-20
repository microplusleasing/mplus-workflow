import * as z from "zod"
import { RequestHeaderSchema } from "@/schemas";
import { IResFetchrequestotherheaderlist } from "@/interfaces/apis/fetchrequestotherheaderlist/i-res-fetchrequestotherheaderlist";
import { IResponseError } from "@/interfaces/apis/i-response-error";
import { X_REQUEST_OTHER_HEADER } from "@prisma/client";

// Client-side function to call the API route
export const createrequestheaderapi = async (values: z.infer<typeof RequestHeaderSchema>) => {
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

                if (file.fileContent instanceof Blob) {

                    // create a File object form the Blob with the name and type
                    const fileToUpload = new File(
                        [file.fileContent],
                        file.fileName,
                        { type: file.fileType }
                    );

                    formData.append(`files_${index + 1}`, fileToUpload);
                } else {
                    console.error('File content is not a Blob');
                }

            });
        }

        const response = await fetch('/api/auth/createrequestheaderapi', {
            method: 'POST',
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

export const fetchrequestotherheaderlist = async (req: any): Promise<IResFetchrequestotherheaderlist | IResponseError> => {
    try {
        const response = await fetch('/api/auth/fetchrequestotherheaderlist', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        if (!response.ok) {
            const error = await response.json();
            const responseData = {
                status: response.status,
                message: error.message,
                data: []
            } as IResFetchrequestotherheaderlist;
            return responseData;
        }

        const data = await response.json() as (X_REQUEST_OTHER_HEADER & { X_SUBJECT_LOA: { SUBJECT_NAME: string } })[];
        const responseData = {
            status: response.status,
            message: 'Success',
            data: data
        } as IResFetchrequestotherheaderlist

        return responseData

    } catch (e) {
        console.error('Error (fetchrequestotherheaderlist):', e);
        return { err_message: 'Error (fetchrequestotherheaderlist):', e } as IResponseError
    }
}