import { IOracleUsermap } from "@/lib/oracle-mapping";
import { X_REQUEST_OTHER_DETAIL_COMMENT } from "@prisma/client";

export interface IResFetchdetailapprovercommenthistorybyid {
    status: number
    message: string
    data: {
        data: (X_REQUEST_OTHER_DETAIL_COMMENT & {
            X_REQUEST_OTHER_DETAIL: {
                FILE_COUNT_ATTACHED: number;
            };
        } & IOracleUsermap)[],
        can_edit_comment: boolean,
        can_add_comment: boolean
    };
}