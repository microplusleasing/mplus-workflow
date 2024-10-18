import { IOracleUser } from "@/lib/oracle-mapping"
import { X_SUBJECT_LOA_LIST } from "@prisma/client"

export interface IResUpdateloalist {
    status: number;
    update_status: boolean
    message: string
    data: (X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[] | null
}