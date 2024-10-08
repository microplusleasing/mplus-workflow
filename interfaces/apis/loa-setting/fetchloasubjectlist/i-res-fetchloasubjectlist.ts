import { X_SUBJECT_LOA } from "@prisma/client";

export interface IResFetchLoaSubjectList {
    status: number;
    message: string;
    data: X_SUBJECT_LOA[];

}