import * as z from "zod"
import { EditRequestDetailSchema, RecreateRequestOtherSchema, RequestHeaderSchema } from "@/schemas";
import { IResFetchownedrequestheaderlist } from "@/interfaces/apis/workflow/fetchownedrequestheaderlist/i-res-fetchownedrequestheaderlist";
import { IResponseError } from "@/interfaces/apis/i-response-error";
import { X_REQUEST_OTHER_DETAIL_ATTACH, X_REQUEST_OTHER_DETAIL_COMMENT, X_REQUEST_OTHER_HEADER, X_SUBJECT_LOA } from "@prisma/client";
import { IResFetchdetailcommenthistorybyid } from "@/interfaces/apis/workflow/fetchdetailcommenthistorybyid/i-res-fetchdetailcommenthistorybyid";
import { IResFetchhistoryrequestheaderlist } from "@/interfaces/apis/workflow/fetchhistoryrequestheaderlist/i-res-fetchhistoryrequestheaderlist";
import { IResSendrequestheader } from '@/interfaces/apis/workflow/sendrequestheader/i-res-sendrequestheader';
import { IOracleUsermap } from "./oracle-mapping";
import { IResFetchattachfileotherrequestheader } from "@/interfaces/apis/workflow/fetchattachfileotherrequestheader/i-res-fetchattachfileotherrequestheader";
import { IResFetchattachfileotherrequestheaderfix } from "@/interfaces/apis/workflow/fetchattachfileotherrequestheader/i-res-fetchattachfileotherrequestheader_fix";
import { IResFetchapproverequestheaderlist } from "@/interfaces/apis/workflow/fetchapproverequestheaderlist/i-res-fetchapproverequestheaderlist";
import { IResFetchdetailapprovercommenthistorybyid } from "@/interfaces/apis/workflow/fetchdetailapprovercommenthistorybyid/i-res-fetchdetailapprovercommenthistorybyid";
import { IResponseBasic } from "@/interfaces/apis/i-response-basic";
import { IReqCreatecommentapproverrequestother } from "@/interfaces/apis/workflow/createcommentapproverrequestother/i-req-createcommentapproverrequestother";
import { IReqSendApproveRequestHeader } from "@/interfaces/apis/workflow/sendapproverequestheader/i-req-sendapproverequestheader";
import { IResSendApproveRequestHeader } from "@/interfaces/apis/workflow/sendapproverequestheader/i-res-sendapproverequestheader";
import { IReqSendReworkRequestHeader } from "@/interfaces/apis/workflow/sendreworkrequestheaderlist/i-req-sendreworkrequestheader";
import { IResSendReworkRequestHeader } from "@/interfaces/apis/workflow/sendreworkrequestheaderlist/i-res-sendreworkrequestheader";
import { fetchapi, fetchapi_basic } from "@/lib/mssql-service";
import { IResFetchdetailownedcommenthistorybyid } from "@/interfaces/apis/workflow-history/fetchdetailownedcommenthistorybyid/i-res-fetchdetailownedcommenthistorybyid";
import { IResFetchownedhistoryrequestheaderlist } from "@/interfaces/apis/workflow-history/fetchownedhistoryrequestheaderlist/i-res-fetchownedhistoryrequestheaderlist";
import { IReqfetchownedhistoryrequestheaderlist } from "@/interfaces/apis/workflow-history/fetchownedhistoryrequestheaderlist/i-req-fetchownedhistoryrequestheaderlist";
import { IReqfetchhistoryrequestheaderlist } from "@/interfaces/apis/workflow/fetchhistoryrequestheaderlist/i-req-fetchhistoryreqeustheaderlist";
import { IResCanclerequestheader } from "@/interfaces/apis/workflow/canclerequestheader/i-res-canclerequestheader";
import { IReqCanclerequestheader } from "@/interfaces/apis/workflow/canclerequestheader/i-req-canclerequestheader";
import { IResFetchSubjectMaster } from "@/interfaces/apis/workflow/fetchsubjectmaster/i-res-fetchsubjectmaster";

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
                    console.error('File content is not a Blob', file.fileContent);
                }

            });
        }

        const response = await fetch('/api/auth/createrequestheader', {
            method: 'POST',
            body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
            if (response.status === 403) {
                return { error: data.error || 'unauthorized' };
            } else {
                return { error: data.error || 'Failed to create request' };
            }
        }

        return { success: data.success };
    } catch (error) {
        console.error('Error:', error);
        return { error: 'Something went wrong' };
    }
};

export const recreatecommentrequestother = async (values: z.infer<typeof RecreateRequestOtherSchema>) => {
    try {

        // Create a new FormData object
        const formData = new FormData();

        // Append the form data to the FormData object
        formData.append('doc_id_field', values.doc_id_field);
        formData.append('doc_no_field', values.doc_no_field);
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
                    console.error('File content is not a Blob', file.fileContent);
                }

            });
        }

        const response = await fetch('/api/auth/recreatecommentrequestother', {
            method: 'POST',
            body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
            if (response.status === 403) {
                return { error: data.error || 'unauthorized' };
            } else {
                return { error: data.error || 'Failed to create request' };
            }
        }

        return { success: data.success };
    } catch (error) {
        console.error('Error:', error);
        return { error: 'Something went wrong' };
    }
};

export const editrequestotherdetail = async (values: z.infer<typeof EditRequestDetailSchema>) => {
    try {

        const formData = new FormData();

        // Append the form data to the FormData object
        formData.append('comment_id_field', values.comment_id_field);
        formData.append('detail_id_field', values.detail_id_field ?? '');
        formData.append('is_file_edit', values.is_file_edit.toString());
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
                    console.error('File content is not a Blob', file.fileContent);
                }

            });
        }

        const response = await fetch('/api/auth/editrequestotherheader', {
            method: 'POST',
            body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
            if (response.status === 403) {
                return { error: data.error || 'unauthorized' };
            } else {
                return { error: data.error || 'Failed to create request' };
            }
        }


        return { success: data.success };
    } catch (error) {
        console.error('Error:', error);
        return { error: 'Something went wrong' };
    }
};

export const createcommentapproverrequestother = async (data: IReqCreatecommentapproverrequestother): Promise<{ responseData: IResponseBasic; isError: boolean }> => {
    return fetchapi<{ status: number; message: string; data: any[]; }, IResponseBasic>('/api/auth/createcommentapproverrequestother', 'POST', data);
};

export const fetchownedrequestheaderlist = async (): Promise<{ responseData: IResFetchownedrequestheaderlist; isError: boolean }> => {
    return fetchapi<(X_REQUEST_OTHER_HEADER & { X_SUBJECT_LOA: { SUBJECT_NAME: string }; CAN_REQUEST: boolean; })[], IResFetchownedrequestheaderlist>('/api/auth/fetchownedrequestheaderlist', 'POST');
};

export const fetchapproverequestheaderlist = async (): Promise<{ responseData: IResFetchapproverequestheaderlist; isError: boolean }> => {
    return fetchapi<(X_REQUEST_OTHER_HEADER & {
        X_SUBJECT_LOA: {
            SUBJECT_NAME: string;
        }; CAN_APPROVED: boolean;
    })[], IResFetchapproverequestheaderlist>('/api/auth/fetchapproverequestheaderlist', 'POST');
};

export const fetchdetailcommenthistorybyid = async (doc_id: string): Promise<{ responseData: IResFetchdetailcommenthistorybyid, isError: boolean }> => {
    return fetchapi<({
        data: (X_REQUEST_OTHER_DETAIL_COMMENT & {
            X_REQUEST_OTHER_DETAIL: {
                FILE_COUNT_ATTACHED: number;
                DETAIL_ID: string;
            }[];
        } & IOracleUsermap)[],
        can_edit_request: boolean,
        can_add_request: boolean
    }), IResFetchdetailcommenthistorybyid>(`/api/auth/fetchdetailcommenthistorybyid?doc_id=${doc_id}`, 'GET');
};

export const fetchdetailapprovercommenthistorybyid = async (doc_id: string): Promise<{ responseData: IResFetchdetailapprovercommenthistorybyid, isError: boolean }> => {
    return fetchapi<({
        data: (X_REQUEST_OTHER_DETAIL_COMMENT & {
            X_REQUEST_OTHER_DETAIL: {
                FILE_COUNT_ATTACHED: number;
                DETAIL_ID: string;
            }[];
        } & IOracleUsermap)[],
        can_edit_comment: boolean,
        can_add_comment: boolean
    }), IResFetchdetailapprovercommenthistorybyid>(`/api/auth/fetchdetailapprovercommenthistorybyid?doc_id=${doc_id}`, 'GET');
};

export const fetchhistoryrequestheaderlist = async (
    req: IReqfetchhistoryrequestheaderlist
): Promise<{
    responseData: IResFetchhistoryrequestheaderlist
    isError: boolean
}> => {
    return fetchapi_basic<
        {
            data: (X_REQUEST_OTHER_HEADER & {
                X_SUBJECT_LOA: { SUBJECT_NAME: string }
            })[]
            pagesize: number
            currentpage: number
            rowcount: number
            pagecount: number
        },
        IResFetchhistoryrequestheaderlist
    >('/api/auth/fetchhistoryrequestheaderlist', 'POST', req)
}

export const fetchsubjectmaster = async (): Promise<{
    responseData: IResFetchSubjectMaster
    isError: boolean
}> => {
    return fetchapi<X_SUBJECT_LOA[], IResFetchSubjectMaster>(
        `/api/auth/fetchsubjectmaster`,
        'GET'
    );
};

export const sendrequestheader = async (requestData: { doc_id: string }): Promise<{ responseData: IResSendrequestheader, isError: boolean }> => {
    return fetchapi<{ status: number; message: string; data: any[]; }, IResSendrequestheader>(`/api/auth/sendrequestheader`, 'POST', requestData);
};

// export const canclerequestheader = async (requestData: { doc_id: string }): Promise<{ responseData: IResCanclerequestheader, isError: boolean }> => {
//     return fetchapi<{ status: number; message: string; data: any[]; }, IResCanclerequestheader>(`/api/auth/canclerequestheader`, 'POST', requestData);
// };

export const fetchattachfileotherrequestheader = async (request: { detail_id: string }): Promise<{ responseData: IResFetchattachfileotherrequestheader, isError: boolean }> => {
    return fetchapi<X_REQUEST_OTHER_DETAIL_ATTACH[], IResFetchattachfileotherrequestheader>(`/api/auth/fetchattachfileotherrequestheader`, 'POST', request);
}

export const sendapproverequestheader = async (data: IReqSendApproveRequestHeader): Promise<{ responseData: IResSendApproveRequestHeader, isError: boolean }> => {
    return fetchapi<{ status: number; message: string; data: any[]; }, IResSendApproveRequestHeader>(`/api/auth/sendapproverequestheader`, 'POST', data);
}

export const sendreworkrequestheaderlist = async (data: IReqSendReworkRequestHeader): Promise<{ responseData: IResSendReworkRequestHeader, isError: boolean }> => {
    return fetchapi<{ status: number; message: string; data: any[]; }, IResSendReworkRequestHeader>(`/api/auth/sendreworkrequestheaderlist`, 'POST', data);
}

// export const fetchattachfileotherrequestheader_fix = async (request: { detail_id: string }): Promise<{ responseData: IResFetchattachfileotherrequestheaderfix, isError: boolean }> => {
//     return fetchapi<{ base64: string, filename: string, filetype: string }[], IResFetchattachfileotherrequestheaderfix>(`/api/auth/fetchattachfileotherrequestheader`, 'POST', request);
// }


/* ... owned history ... */

export const fetchownedhistoryrequestheaderlist = async (data: IReqfetchownedhistoryrequestheaderlist): Promise<{ responseData: IResFetchownedhistoryrequestheaderlist; isError: boolean }> => {
    return fetchapi_basic<(X_REQUEST_OTHER_HEADER & {
        X_SUBJECT_LOA: {
            SUBJECT_NAME: string;
        };
    }), IResFetchownedhistoryrequestheaderlist>('/api/auth/fetchownedhistoryrequestheaderlist', 'POST', data);
};

export const fetchdetailownedcommenthistorybyid = async (doc_id: string): Promise<{ responseData: IResFetchdetailownedcommenthistorybyid, isError: boolean }> => {
    return fetchapi_basic<(X_REQUEST_OTHER_DETAIL_COMMENT & {
        X_REQUEST_OTHER_DETAIL: {
            FILE_COUNT_ATTACHED: number;
            DETAIL_ID: string;
        }[];
    } & IOracleUsermap)[], IResFetchdetailownedcommenthistorybyid>(`/api/auth/fetchdetailownedcommenthistorybyid?doc_id=${doc_id}`, 'GET');
};

export const canclerequestheader = async (req: IReqCanclerequestheader) => {
    try {
        const response = await fetch(`/api/auth/canclerequestheader`, {
            method: `POST`,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(req) // Ensure the `values` object matches the schema
        });

        const responseResult = await response.json() as IResCanclerequestheader;

        if (!response.ok) {
            return {
                responseData: {
                    delete_status: false,
                    message: responseResult.message ?? `API Error`,
                    status: response.status
                },
                isError: true
            };
        }

        return {
            responseData: {
                message: responseResult.message,
                status: response.status,
                data: []
            },
            isError: false
        };

    } catch (e: any) {
        return {
            responseData: {
                delete_status: false,
                message: `Error (canclerequestheader) : ${e.message}`
            },
            isError: true
        };
    }
};