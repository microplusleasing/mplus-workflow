import { X_REQUEST_OTHER_DETAIL } from "@prisma/client"

export interface IResFetchhistoryrequestheaderlist {
    status: number
    message: string
    data: X_REQUEST_OTHER_DETAIL[]
}