import * as z from "zod"
import { RequestHeaderSchema } from "@/schemas";
import { IResFetchowedrequestheaderlist } from "@/interfaces/apis/fetchowedrequestheaderlist/i-res-fetchowedrequestheaderlist";
import { IResponseError } from "@/interfaces/apis/i-response-error";
import { X_REQUEST_OTHER_DETAIL_COMMENT, X_REQUEST_OTHER_HEADER } from "@prisma/client";
import { IResFetchdetailcommenthistorybyid } from "@/interfaces/apis/fetchdetailcommenthistorybyid/i-res-fetchdetailcommenthistorybyid";
import { IResFetchhistoryrequestheaderlist } from "@/interfaces/apis/fetchhistoryrequestheaderlist/i-res-fetchhistoryrequestheaderlist";
import { IResSendrequestheader } from "@/interfaces/apis/sendrequestheader/i-res-sendrequestheader";

// Client-side function to call the API route
export const createrequestheader = async (values: z.infer<typeof RequestHeaderSchema>) => {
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

        const response = await fetch('/api/auth/createrequestheader', {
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

/* ... for now handle with only 'POST' and 'GET' method (you can addmore method type if you need)... */
async function fetchapi<FetchResponseType, ApiResponseType extends { status: number; message: string; data: FetchResponseType }>(
    url: string,
    method: 'GET' | 'POST' = 'GET',
    body?: any
): Promise<{ responseData: ApiResponseType; isError: boolean }> {
    try {
        const options: RequestInit = {
            method,
            headers: {
                'Content-Type': 'application/json',
            },
        };

        if (body) {
            options.body = JSON.stringify(body);
        }

        const response = await fetch(url, options);

        if (!response.ok) {
            const error = await response.json();
            const responseData: ApiResponseType = {
                status: response.status,
                message: error.message,
                data: [] as FetchResponseType, // Adjust based on your requirements
            } as ApiResponseType;
            return { responseData, isError: true };
        }

        const data = await response.json() as FetchResponseType;
        const responseData: ApiResponseType = {
            status: response.status,
            message: 'Success',
            data
        } as ApiResponseType; // Now U will have status and message

        return { responseData, isError: false };
    } catch (e) {
        console.error(`Error (fetchData):`, e);
        const responseData: ApiResponseType = {
            status: 500,
            message: `Error (fetchData): ${e}`,
            data: [] as FetchResponseType, // Adjust based on your requirements
        } as ApiResponseType;
        return { responseData, isError: true };
    }
}



export const fetchowedrequestheaderlist = async (): Promise<{ responseData: IResFetchowedrequestheaderlist; isError: boolean }> => {
    return fetchapi<(X_REQUEST_OTHER_HEADER & { X_SUBJECT_LOA: { SUBJECT_NAME: string } })[], IResFetchowedrequestheaderlist>('/api/auth/fetchowedrequestheaderlist', 'POST');
};

export const fetchdetailcommenthistorybyid = async (doc_id: string): Promise<{ responseData: IResFetchdetailcommenthistorybyid, isError: boolean }> => {
    return fetchapi<(X_REQUEST_OTHER_DETAIL_COMMENT & { X_REQUEST_OTHER_DETAIL: { FILE_COUNT_ATTACHED: number } })[], IResFetchdetailcommenthistorybyid>(`/api/auth/fetchdetailcommenthistorybyid?doc_id=${doc_id}`, 'GET');
};

export const fetchhistoryrequestheaderlist = async (requestData: { pageno: number, pagesize: number }): Promise<{ responseData: IResFetchhistoryrequestheaderlist, isError: boolean }> => {
    return fetchapi<(X_REQUEST_OTHER_HEADER & {X_SUBJECT_LOA: {SUBJECT_NAME: string}})[], IResFetchhistoryrequestheaderlist>(`/api/auth/fetchhistoryrequestheaderlist`, 'POST', requestData);
};

export const sendrequestheader = async (requestData: {doc_id: string}): Promise<{ responseData: IResSendrequestheader, isError: boolean }> => {
    return fetchapi<any[], IResSendrequestheader>(`/api/auth/sendrequestheader`, 'POST', requestData);
};