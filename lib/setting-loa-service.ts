import * as z from "zod"
import { IResFetchLoaSubjectList } from "@/interfaces/apis/loa-setting/fetchloasubjectlist/i-res-fetchloasubjectlist";
import { fetchapi_basic } from "./mssql-service";
import { X_SUBJECT_LOA, X_SUBJECT_LOA_LIST } from "@prisma/client";
import { IOracleUser, IOracleUsermap } from "./oracle-mapping";
import { IReqcheckinsertloabyusername } from "@/interfaces/apis/loa-setting/checkinsertloabyusername/i-req-checkinsertloabyusername";
import { IRescheckinsertloabyusername } from "@/interfaces/apis/loa-setting/checkinsertloabyusername/i-res-checkinsertloabyusername";
import { CreateLoaSubjectSchema, UpdateLoaSubjectSchema } from "@/schemas";
import { IResUpdateloalist } from "@/interfaces/apis/loa-setting/updateloalist/i-res-updateloalist";
import { IReqmaporacleuserbyusername } from "@/interfaces/apis/loa-setting/maporacleuserbyusername/i-req-maporacleuserbyusername";
import { IResmaporacleuserbyusername } from "@/interfaces/apis/loa-setting/maporacleuserbyusername/i-res-maporacleuserbyusername";
import { IReqcreatesubjectloalist } from "@/interfaces/apis/loa-setting/createsubjectloalist/i-res-createsubjectloalist";
import { IReqfetchloasubjectlist } from "@/interfaces/apis/loa-setting/fetchloasubjectlist/i-req-fetchloasubjectlist";
import { IResdeletesubjectloa } from "@/interfaces/apis/loa-setting/deletesubjectloa/i-res-deletesubjectloa";
import { IReqdeletesubjectloa } from "@/interfaces/apis/loa-setting/deletesubjectloa/i-req-deletesubjectloa";
import { IReqCheckoraclepermssionmenuid } from "@/interfaces/apis/loa-setting/checkoraclepermissionmenuid/i-req-checkoraclepermissionmenuid";
import { IResCheckoraclepermissionmenuid, IResCheckoraclepermissionmenuidData } from "@/interfaces/apis/loa-setting/checkoraclepermissionmenuid/i-res-checkoraclepermissionmenuid";

export const checkinsertloalistbyusername = async (data: IReqcheckinsertloabyusername) => {
    try {

        const response = await fetch(`/api/auth/checkinsertloalistbyusername`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                loa_id: data.loa_id,
                subject_id: data.subject_id
            })
        })

        const responseResult = await response.json() as IRescheckinsertloabyusername

        if (!response.ok) {
            const responseData = {
                status: response.status,
                insert_valid: false,
                message: responseResult.message ?? `ไม่สามารถตรวจสอบได้ (API Error)`
            } as IRescheckinsertloabyusername
            return { responseData, isError: true }
        }


        const responseData = {
            status: responseResult.status,
            insert_valid: responseResult.insert_valid,
            message: responseResult.message,
            data: responseResult.data
        }

        /* ... finish ... */
        /* ... return status of check valid ... */
        return { responseData, isError: false }

    } catch (e: any) {
        console.error(`Error : (checkinsertloalistbyusername)`)
        const responseData = {
            insert_valid: false,
            message: `Error : (checkinsertloalistbyusername)`
        } as IRescheckinsertloabyusername
        return { responseData, isError: true }
    }
}

export const maporacleuserbyusername = async (data: IReqmaporacleuserbyusername) => {
    try {

        const response = await fetch(`/api/auth/maporacleuserbyusername`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                loa_id: data.loa_id
            })
        })

        const responseResult = await response.json() as IResmaporacleuserbyusername

        if (!response.ok) {
            const responseData = {
                status: response.status,
                insert_valid: false,
                message: responseResult.message ?? `ไม่สามารถตรวจสอบได้ (API Error)`
            } as IResmaporacleuserbyusername
            return { responseData, isError: true }
        }


        const responseData = {
            status: responseResult.status,
            insert_valid: responseResult.insert_valid,
            message: responseResult.message,
            data: responseResult.data
        }

        /* ... finish ... */
        /* ... return status of check valid ... */
        return { responseData, isError: false }

    } catch (e: any) {
        console.error(`Error : (maporacleuserbyusername)`)
        const responseData = {
            insert_valid: false,
            message: `Error : (maporacleuserbyusername)`
        } as IResmaporacleuserbyusername
        return { responseData, isError: true }
    }
}

export const updateloalist = async (values: z.infer<typeof UpdateLoaSubjectSchema>) => {
    try {
        const response = await fetch(`/api/auth/updateloalist`, {
            method: `POST`,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(values) // Ensure the `values` object matches the schema
        });

        const responseResult = await response.json() as IResUpdateloalist;

        if (!response.ok) {
            return {
                responseData: {
                    status: response.status,
                    update_status: false,
                    message: responseResult.message ?? `API Error`
                },
                isError: true
            };
        }

        return {
            responseData: {
                status: responseResult.status,
                update_status: responseResult.update_status,
                message: responseResult.message,
                data: responseResult.data
            },
            isError: false
        };

    } catch (e: any) {
        return {
            responseData: {
                update_status: false,
                message: `Error (updateloalist) : ${e.message}`
            },
            isError: true
        };
    }
};

export const createsubjectloalist = async (values: z.infer<typeof CreateLoaSubjectSchema>) => {
    try {
        const response = await fetch(`/api/auth/createsubjectloalist`, {
            method: `POST`,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(values) // Ensure the `values` object matches the schema
        });

        const responseResult = await response.json() as IReqcreatesubjectloalist;

        if (!response.ok) {
            return {
                responseData: {
                    update_status: false,
                    message: responseResult.message ?? `API Error`,
                    status: response.status
                },
                isError: true
            };
        }

        return {
            responseData: {
                create_status: responseResult.create_status,
                message: responseResult.message,
                status: response.status
            },
            isError: false
        };

    } catch (e: any) {
        return {
            responseData: {
                update_status: false,
                message: `Error (createsubjectloalist) : ${e.message}`
            },
            isError: true
        };
    }
};

export const deletesubjectloa = async (req: IReqdeletesubjectloa) => {
    try {
        const response = await fetch(`/api/auth/deletesubjectloa`, {
            method: `POST`,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(req) // Ensure the `values` object matches the schema
        });

        const responseResult = await response.json() as IResdeletesubjectloa;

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
                delete_status: responseResult.delete_status,
                message: responseResult.message,
                status: response.status
            },
            isError: false
        };

    } catch (e: any) {
        return {
            responseData: {
                delete_status: false,
                message: `Error (deletesubjectloa) : ${e.message}`
            },
            isError: true
        };
    }
};

export const checkoraclepermissionmenuid = async (req: IReqCheckoraclepermssionmenuid): Promise<{ responseData: IResCheckoraclepermissionmenuid, isError: boolean}> => {
    try {
        const response = await fetch(`/api/auth/checkoraclepermissionmenuid?menuid=${req.menuid}`, {
            method: `GET`,
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const responseResult = await response.json() as IResCheckoraclepermissionmenuid;

        if (!response.ok) {
            return {
                responseData: {
                    status: response.status,
                    message: responseResult.message ?? `API Error`,
                    data: {} as IResCheckoraclepermissionmenuidData
                },
                isError: true
            };
        }

        return {
            responseData: {
                status: response.status,
                message: responseResult.message,
                data: responseResult.data
            },
            isError: false
        };

    } catch (e: any) {
        return {
            responseData: {
                status: 500,
                message: `Error (deletesubjectloa) : ${e.message}`,
                data: {} as IResCheckoraclepermissionmenuidData
            },
            isError: true
        };
    }
}

export const fetchloasubjectlist = async (req: IReqfetchloasubjectlist): Promise<{ responseData: IResFetchLoaSubjectList, isError: boolean }> => {
    return fetchapi_basic<{
        data: (X_SUBJECT_LOA & {
            X_SUBJECT_LOA_LIST: (X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[];
        })[],
        pagesize: number,
        currentpage: number,
        rowcount: number,
        pagecount: number,
    },
        IResFetchLoaSubjectList
    >
        (`/api/auth/fetchloasubjectlist`, 'POST', req);
};