import { X_REQUEST_OTHER_HEADER } from "@prisma/client"

export interface IResFetchownedhistoryrequestheaderlist {
    status: number
    message: string
    data: (X_REQUEST_OTHER_HEADER & {
        X_SUBJECT_LOA: {
            SUBJECT_NAME: string;
        }
    });
}