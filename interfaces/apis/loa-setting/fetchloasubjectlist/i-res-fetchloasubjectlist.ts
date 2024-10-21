import { IOracleUser } from "@/lib/oracle-mapping";
import { X_SUBJECT_LOA, X_SUBJECT_LOA_LIST } from "@prisma/client";

export interface IResFetchLoaSubjectList {
    status: number;
    message: string;
    data: {
        data: (X_SUBJECT_LOA & {
            X_SUBJECT_LOA_LIST: (X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[];
        })[],
        pagesize: number,
        currentpage: number,
        rowcount: number,
        pagecount: number,
    }

}