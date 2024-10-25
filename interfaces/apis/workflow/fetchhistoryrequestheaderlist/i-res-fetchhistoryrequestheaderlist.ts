import { X_REQUEST_OTHER_HEADER } from "@prisma/client"

export interface IResFetchhistoryrequestheaderlist {
    status: number;
    message: string;
    data: IResFetchhistoryrequestheaderlistData
}

export interface IResFetchhistoryrequestheaderlistData {
    data: (X_REQUEST_OTHER_HEADER & { X_SUBJECT_LOA: { SUBJECT_NAME: string } })[],
    pagesize: number,
    currentpage: number,
    rowcount: number,
    pagecount: number,
}