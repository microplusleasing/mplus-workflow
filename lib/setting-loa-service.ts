import { IResFetchLoaSubjectList } from "@/interfaces/apis/loa-setting/fetchloasubjectlist/i-res-fetchloasubjectlist";
import { fetchapi_basic } from "./mssql-service";
import { X_SUBJECT_LOA, X_SUBJECT_LOA_LIST } from "@prisma/client";
import { IOracleUser, IOracleUsermap } from "./oracle-mapping";

export const fetchloasubjectlist = async (req: any): Promise<{ responseData: IResFetchLoaSubjectList, isError: boolean }> => {
    return fetchapi_basic<(X_SUBJECT_LOA & { X_SUBJECT_LOA_LIST: (X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[] })[], IResFetchLoaSubjectList>(`/api/auth/fetchloasubjectlist`, 'POST', req);
};