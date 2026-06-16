import { X_SUBJECT_LOA } from "@prisma/client"

export interface IResFetchSubjectMaster {
    status: number;
    message: string;
    data: X_SUBJECT_LOA[]
}